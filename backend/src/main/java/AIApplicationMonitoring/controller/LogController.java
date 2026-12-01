package AIApplicationMonitoring.controller;

import AIApplicationMonitoring.entity.ApplicationLog;
import AIApplicationMonitoring.repository.LogRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import java.nio.charset.StandardCharsets;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/logs")
public class LogController {

    private final LogRepository logRepository;

    public LogController(LogRepository logRepository) {
        this.logRepository = logRepository;
    }

    @GetMapping
    public List<ApplicationLog> getAllLogs() {
        return logRepository.findAll();
    }

    @GetMapping("/recent")
    public List<ApplicationLog> getRecentLogs() {
        return logRepository.findTop20ByOrderByCreatedAtDesc();
    }

    @PostMapping
    public ApplicationLog createLog(@RequestBody ApplicationLog log) {
        return logRepository.save(log);
    }

    @GetMapping("/count")
    public Map<String, Long> getLogCounts() {
        return Map.of(
                "total", logRepository.count(),
                "errors", logRepository.countByLevelIgnoreCase("ERROR"),
                "warnings", logRepository.countByLevelIgnoreCase("WARNING"),
                "info", logRepository.countByLevelIgnoreCase("INFO"));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, Object> uploadLogFile(@RequestParam("file") MultipartFile file)
            throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Log file cannot be empty.");
        }

        String originalName = file.getOriginalFilename();
        if (originalName == null
                || !(originalName.toLowerCase().endsWith(".txt")
                        || originalName.toLowerCase().endsWith(".log")
                        || originalName.toLowerCase().endsWith(".csv"))) {
            throw new IllegalArgumentException("Only TXT, LOG, and CSV files are supported.");
        }

        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("Log file must be smaller than 10 MB.");
        }

        String content = new String(file.getBytes(), StandardCharsets.UTF_8);
        String[] lines = content.split("\\R");
        List<ApplicationLog> savedLogs = new ArrayList<>();

        for (String line : lines) {
            String message = line.trim();
            if (message.isEmpty()) {
                continue;
            }

            ApplicationLog log = new ApplicationLog();
            String upperLine = message.toUpperCase();
            if (upperLine.contains("ERROR") || upperLine.contains("SEVERE")
                    || upperLine.contains("FATAL")) {
                log.setLevel("ERROR");
            } else if (upperLine.contains("WARN")) {
                log.setLevel("WARNING");
            } else if (upperLine.contains("DEBUG")) {
                log.setLevel("DEBUG");
            } else {
                log.setLevel("INFO");
            }

            log.setApplicationName(originalName);
            log.setMessage(message.length() > 2000
                    ? message.substring(0, 2000)
                    : message);
            savedLogs.add(log);

            if (savedLogs.size() >= 1000) {
                break;
            }
        }

        if (savedLogs.isEmpty()) {
            throw new IllegalArgumentException("The uploaded log file has no usable lines.");
        }

        logRepository.saveAll(savedLogs);

        return Map.of(
                "message", "Log file uploaded successfully",
                "fileName", originalName,
                "importedLogs", savedLogs.size());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleBadUpload(IllegalArgumentException exception) {
        return Map.of("error", exception.getMessage());
    }
}