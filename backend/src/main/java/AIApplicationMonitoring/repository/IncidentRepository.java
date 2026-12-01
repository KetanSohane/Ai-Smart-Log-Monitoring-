
package AIApplicationMonitoring.repository;

import AIApplicationMonitoring.entity.Incident;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long> {

    List<Incident> findByStatusOrderByCreatedAtDesc(String status);

    List<Incident> findAllByOrderByCreatedAtDesc();

    boolean existsByTitleAndStatus(String title, String status);

    long countByStatusIgnoreCase(String status);

    // Count incidents by severity
    long countBySeverityIgnoreCase(String severity);

    List<Incident> findTop10ByOrderByCreatedAtDesc();
}
