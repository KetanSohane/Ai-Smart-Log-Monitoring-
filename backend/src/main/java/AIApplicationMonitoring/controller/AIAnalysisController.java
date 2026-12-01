
package AIApplicationMonitoring.controller;

import AIApplicationMonitoring.dto.AIAnalysisRequest;
import AIApplicationMonitoring.dto.AIAnalysisResponse;
import AIApplicationMonitoring.service.AIAnalysisService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AIAnalysisController {

    private final AIAnalysisService aiAnalysisService;

    public AIAnalysisController(
            AIAnalysisService aiAnalysisService) {
        this.aiAnalysisService = aiAnalysisService;
    }

    @PostMapping("/analyze")
    public AIAnalysisResponse analyze(
            @RequestBody AIAnalysisRequest request) {

        return aiAnalysisService.analyzeLogs(
                request.getMessage());
    }
}
