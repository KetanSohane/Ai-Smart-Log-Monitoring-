
package AIApplicationMonitoring.controller;

import AIApplicationMonitoring.entity.Incident;
import AIApplicationMonitoring.repository.IncidentRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentRepository incidentRepository;

    public IncidentController(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    // Get all incidents
    @GetMapping
    public List<Incident> getAllIncidents() {
        return incidentRepository.findAll();
    }

    // Get latest 10 incidents
    @GetMapping("/recent")
    public List<Incident> getRecentIncidents() {
        return incidentRepository.findTop10ByOrderByCreatedAtDesc();
    }

    // Get incident summary
    @GetMapping("/summary")
    public Map<String, Long> getIncidentSummary() {

        long totalIncidents = incidentRepository.count();

        long openIncidents = incidentRepository.countByStatusIgnoreCase("OPEN");

        long resolvedIncidents = incidentRepository.countByStatusIgnoreCase("RESOLVED");

        long highSeverityIncidents = incidentRepository.countBySeverityIgnoreCase("HIGH");

        return Map.of(
                "totalIncidents", totalIncidents,
                "openIncidents", openIncidents,
                "resolvedIncidents", resolvedIncidents,
                "highSeverityIncidents", highSeverityIncidents);
    }

    // Create incident
    @PostMapping
    public Incident createIncident(@RequestBody Incident incident) {
        return incidentRepository.save(incident);
    }

    // Update incident
    @PutMapping("/{id}")
    public Incident updateIncident(
            @PathVariable Long id,
            @RequestBody Incident updatedIncident) {

        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Incident not found"));

        incident.setTitle(updatedIncident.getTitle());
        incident.setDescription(updatedIncident.getDescription());
        incident.setSeverity(updatedIncident.getSeverity());
        incident.setStatus(updatedIncident.getStatus());

        return incidentRepository.save(incident);
    }

    // Delete incident
    @DeleteMapping("/{id}")
    public void deleteIncident(@PathVariable Long id) {

        if (!incidentRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Incident not found");
        }

        incidentRepository.deleteById(id);
    }
}
