
package AIApplicationMonitoring.service;

import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;

import AIApplicationMonitoring.entity.Incident;
import AIApplicationMonitoring.repository.IncidentRepository;

import oshi.SystemInfo;
import oshi.hardware.CentralProcessor;
import oshi.hardware.GlobalMemory;

import java.util.HashMap;
import java.util.Map;

@Service
public class MonitoringService {

        private final SystemInfo systemInfo = new SystemInfo();
        private final CentralProcessor processor = systemInfo.getHardware().getProcessor();
        private final GlobalMemory memory = systemInfo.getHardware().getMemory();

        private final IncidentRepository incidentRepository;

        private long[] previousTicks = processor.getSystemCpuLoadTicks();

        public MonitoringService(IncidentRepository incidentRepository) {
                this.incidentRepository = incidentRepository;
        }

        public Map<String, Object> getSystemMetrics() {

                Map<String, Object> metrics = new HashMap<>();

                double cpuUsage = processor.getSystemCpuLoadBetweenTicks(previousTicks) * 100;

                previousTicks = processor.getSystemCpuLoadTicks();

                if (!Double.isFinite(cpuUsage)) {
                        cpuUsage = 0;
                }

                long totalMemory = memory.getTotal();
                long availableMemory = memory.getAvailable();
                long usedMemory = totalMemory - availableMemory;

                double ramUsage = totalMemory > 0
                                ? (usedMemory * 100.0) / totalMemory
                                : 0;

                double finalCpu = Math.round(cpuUsage * 100.0) / 100.0;
                double finalRam = Math.round(ramUsage * 100.0) / 100.0;

                metrics.put("cpuUsage", finalCpu);
                metrics.put("ramUsage", finalRam);

                metrics.put("totalRamGB",
                                Math.round(totalMemory / (1024.0 * 1024 * 1024) * 100.0) / 100.0);

                metrics.put("usedRamGB",
                                Math.round(usedMemory / (1024.0 * 1024 * 1024) * 100.0) / 100.0);

                // CPU incident create or resolve
                if (finalCpu >= 80) {
                        createIncidentIfNotExists(
                                        "High CPU Usage",
                                        "HIGH",
                                        "CPU usage has crossed 80%. Current usage: " + finalCpu + "%");
                } else {
                        resolveIncidentIfOpen("High CPU Usage");
                }

                // RAM incident create or resolve
                if (finalRam >= 80) {
                        createIncidentIfNotExists(
                                        "High RAM Usage",
                                        "HIGH",
                                        "RAM usage has crossed 80%. Current usage: " + finalRam + "%");
                } else {
                        resolveIncidentIfOpen("High RAM Usage");
                }

                return metrics;
        }

        // Automatically monitor CPU and RAM every 10 seconds
        @Scheduled(fixedRate = 10000)
        public void scheduledMonitoring() {
                getSystemMetrics();
        }

        private void createIncidentIfNotExists(
                        String title, String severity, String description) {

                boolean alreadyExists = incidentRepository.existsByTitleAndStatus(title, "OPEN");

                if (!alreadyExists) {
                        Incident incident = new Incident();

                        incident.setTitle(title);
                        incident.setSeverity(severity);
                        incident.setStatus("OPEN");
                        incident.setDescription(description);

                        incidentRepository.save(incident);
                }
        }

        // Automatically resolve an OPEN incident
        private void resolveIncidentIfOpen(String title) {

                for (Incident incident : incidentRepository.findAllByOrderByCreatedAtDesc()) {

                        if (title.equals(incident.getTitle())
                                        && "OPEN".equalsIgnoreCase(incident.getStatus())) {

                                incident.setStatus("RESOLVED");
                                incidentRepository.save(incident);
                        }
                }
        }
}
