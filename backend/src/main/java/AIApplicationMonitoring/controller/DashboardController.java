package AIApplicationMonitoring.controller;

import AIApplicationMonitoring.repository.LogRepository;
import AIApplicationMonitoring.repository.IncidentRepository;

import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final LogRepository logRepository;
    private final IncidentRepository incidentRepository;

    public DashboardController(
            LogRepository logRepository,
            IncidentRepository incidentRepository) {
        this.logRepository = logRepository;
        this.incidentRepository = incidentRepository;
    }

    @GetMapping
    public Map<String, Object> getDashboard() {

        long totalLogs = logRepository.count();
        long totalErrors = logRepository.countByLevelIgnoreCase("ERROR");
        long totalWarnings = logRepository.countByLevelIgnoreCase("WARNING");
        long totalInfo = logRepository.countByLevelIgnoreCase("INFO");

        long todayErrors = logRepository.countByLevelIgnoreCaseAndCreatedAtAfter(
                "ERROR", LocalDate.now().atStartOfDay());

        long openIncidents = incidentRepository.countByStatusIgnoreCase("OPEN");

        return Map.of(
                "totalLogs", totalLogs,
                "totalErrors", totalErrors,
                "totalWarnings", totalWarnings,
                "totalInfo", totalInfo,
                "todayErrors", todayErrors,
                "openIncidents", openIncidents);
    }
}