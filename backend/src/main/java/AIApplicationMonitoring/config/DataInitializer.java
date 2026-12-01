package AIApplicationMonitoring.config;

import AIApplicationMonitoring.entity.ApplicationLog;
import AIApplicationMonitoring.entity.Incident;
import AIApplicationMonitoring.repository.LogRepository;
import AIApplicationMonitoring.repository.IncidentRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner loadData(
            LogRepository logRepository,
            IncidentRepository incidentRepository) {

        return args -> {

            if (logRepository.count() == 0) {

                ApplicationLog log1 = new ApplicationLog();
                log1.setLevel("INFO");
                log1.setMessage("Application started successfully");
                log1.setApplicationName("Payment Service");

                ApplicationLog log2 = new ApplicationLog();
                log2.setLevel("ERROR");
                log2.setMessage("Database connection failed");
                log2.setApplicationName("Database Service");

                ApplicationLog log3 = new ApplicationLog();
                log3.setLevel("WARNING");
                log3.setMessage("High memory usage detected");
                log3.setApplicationName("Monitoring Service");

                logRepository.save(log1);
                logRepository.save(log2);
                logRepository.save(log3);
            }

            if (incidentRepository.count() == 0) {

                Incident incident = new Incident();
                incident.setTitle("Database Connection Issue");
                incident.setDescription("Database connection failed.");
                incident.setSeverity("HIGH");
                incident.setStatus("OPEN");

                incidentRepository.save(incident);
            }
        };
    }
}