package AIApplicationMonitoring.repository;

import AIApplicationMonitoring.entity.ApplicationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface LogRepository
        extends JpaRepository<ApplicationLog, Long> {

    List<ApplicationLog> findTop20ByOrderByCreatedAtDesc();

    long countByLevelIgnoreCase(String level);

    long countByLevelIgnoreCaseAndCreatedAtAfter(
            String level, LocalDateTime date);
}