package com.projauto.repository;

import com.projauto.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Date;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findAllByOrderByPerformedAtDesc();
    List<AuditLog> findByPerformedByOrderByPerformedAtDesc(String performedBy);
    List<AuditLog> findByEntityTypeOrderByPerformedAtDesc(String entityType);
    List<AuditLog> findByActionOrderByPerformedAtDesc(String action);
    List<AuditLog> findByPerformedAtAfterOrderByPerformedAtDesc(Date since);
    long countByPerformedAtAfter(Date since);
}
