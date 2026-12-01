
package AIApplicationMonitoring.service;

import AIApplicationMonitoring.dto.AIAnalysisResponse;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class AIAnalysisService {

        private static final Logger logger = LoggerFactory.getLogger(AIAnalysisService.class);

        @Value("${gemini.api-key}")
        private String apiKey;

        @Value("${gemini.model}")
        private String model;

        private final ObjectMapper objectMapper;
        private final HttpClient httpClient;

        public AIAnalysisService(ObjectMapper objectMapper) {
                this.objectMapper = objectMapper;

                this.httpClient = HttpClient.newBuilder()
                                .connectTimeout(Duration.ofSeconds(20))
                                .build();
        }

        public AIAnalysisResponse analyzeLogs(String message) {

                if (message == null || message.isBlank()) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Log message cannot be empty");
                }

                if (apiKey == null
                                || apiKey.isBlank()
                                || "your-gemini-api-key".equalsIgnoreCase(apiKey.trim())) {
                        return createFallbackAnalysis(message);
                }

                try {

                        String prompt = """
                                        You are an expert application monitoring engineer.

                                        Analyze the following application logs.

                                        Return a JSON object containing:
                                        severity: LOW, MEDIUM, HIGH, or CRITICAL
                                        analysis: explain the possible problem and its cause
                                        recommendation: provide practical troubleshooting steps

                                        Do not claim an unverified cause is certain.

                                        Application logs:
                                        """ + message;

                        Map<String, Object> requestBody = Map.of(
                                        "contents", List.of(
                                                        Map.of(
                                                                        "parts", List.of(
                                                                                        Map.of("text", prompt)))),
                                        "generationConfig", Map.of(
                                                        "responseMimeType", "application/json",
                                                        "temperature", 0.2));

                        String jsonRequest = objectMapper.writeValueAsString(requestBody);

                        String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/"
                                        + model
                                        + ":generateContent";

                        HttpRequest request = HttpRequest.newBuilder()
                                        .uri(URI.create(endpoint))
                                        .header("Content-Type", "application/json")
                                        .header("x-goog-api-key", apiKey)
                                        .timeout(Duration.ofSeconds(90))
                                        .POST(
                                                        HttpRequest.BodyPublishers.ofString(jsonRequest))
                                        .build();

                        logger.info("Sending application logs to Gemini model: {}", model);

                        HttpResponse<String> response = httpClient.send(
                                        request,
                                        HttpResponse.BodyHandlers.ofString());

                        if (response.statusCode() < 200
                                        || response.statusCode() >= 300) {

                                logger.error(
                                                "Gemini API returned HTTP {}: {}",
                                                response.statusCode(),
                                                response.body());

                                if (response.statusCode() == 429
                                                || response.statusCode() >= 500) {
                                        logger.warn(
                                                        "Gemini API temporarily unavailable with HTTP {}. Using fallback analysis.",
                                                        response.statusCode());
                                        return createFallbackAnalysis(message);
                                }

                                if (response.statusCode() == 400
                                                || response.statusCode() == 401
                                                || response.statusCode() == 403) {
                                        throw new ResponseStatusException(
                                                        HttpStatus.BAD_GATEWAY,
                                                        "Gemini rejected the API key or request configuration.");
                                }

                                throw new ResponseStatusException(
                                                HttpStatus.BAD_GATEWAY,
                                                "Gemini API failed with HTTP status: "
                                                                + response.statusCode());
                        }

                        JsonNode responseJson = objectMapper.readTree(response.body());

                        JsonNode candidates = responseJson.path("candidates");

                        if (!candidates.isArray() || candidates.isEmpty()) {
                                throw new ResponseStatusException(
                                                HttpStatus.BAD_GATEWAY,
                                                "Gemini returned no analysis result");
                        }

                        JsonNode parts = candidates.get(0)
                                        .path("content")
                                        .path("parts");

                        if (!parts.isArray() || parts.isEmpty()) {
                                throw new ResponseStatusException(
                                                HttpStatus.BAD_GATEWAY,
                                                "Gemini returned an empty response");
                        }

                        String aiText = parts.get(0)
                                        .path("text")
                                        .asText();

                        JsonNode result = objectMapper.readTree(aiText);

                        String severity = result.path("severity").asText("MEDIUM");

                        String analysis = result.path("analysis")
                                        .asText("Analysis unavailable");

                        String recommendation = result.path("recommendation")
                                        .asText("Please inspect application logs.");

                        logger.info("Gemini log analysis completed successfully");

                        return new AIAnalysisResponse(
                                        severity,
                                        analysis,
                                        recommendation);

                } catch (InterruptedException e) {

                        Thread.currentThread().interrupt();

                        logger.error("Gemini request was interrupted", e);

                        throw new ResponseStatusException(
                                        HttpStatus.SERVICE_UNAVAILABLE,
                                        "Gemini request was interrupted");

                } catch (IOException e) {

                        logger.error("Gemini API connection failed", e);

                        throw new ResponseStatusException(
                                        HttpStatus.BAD_GATEWAY,
                                        "Gemini connection failed: "
                                                        + e.getClass().getSimpleName()
                                                        + " - "
                                                        + e.getMessage());
                }
        }

        private AIAnalysisResponse createFallbackAnalysis(String message) {
                String upperMessage = message.toUpperCase();
                String severity;
                String analysis;
                String recommendation;

                if (upperMessage.contains("FATAL")
                                || upperMessage.contains("CRITICAL")
                                || upperMessage.contains("OUT OF MEMORY")) {
                        severity = "CRITICAL";
                        analysis = "The log contains a fatal or critical failure. Application availability or process stability may be affected.";
                        recommendation = "Review the full stack trace, restart the affected service if necessary, and check system resource and database logs.";
                } else if (upperMessage.contains("ERROR")
                                || upperMessage.contains("SEVERE")
                                || upperMessage.contains("FAILED")
                                || upperMessage.contains("CONNECTION")) {
                        severity = "HIGH";
                        analysis = "The log indicates an error or failed operation. A database, network, or application dependency may be unavailable.";
                        recommendation = "Check the database and network connection, inspect the complete error log, and retry the failed operation.";
                } else if (upperMessage.contains("WARN")
                                || upperMessage.contains("MEMORY")
                                || upperMessage.contains("CPU")) {
                        severity = "MEDIUM";
                        analysis = "The log reports a warning that may indicate rising resource usage or degraded service performance.";
                        recommendation = "Monitor CPU and memory usage, identify resource-heavy processes, and investigate recent application activity.";
                } else {
                        severity = "LOW";
                        analysis = "The log does not contain a clearly identified error or critical failure.";
                        recommendation = "Continue monitoring application health and retain recent logs for comparison.";
                }

                return new AIAnalysisResponse(
                                severity,
                                analysis + " Local fallback analysis is active because Gemini API configuration is unavailable.",
                                recommendation);
        }
}
