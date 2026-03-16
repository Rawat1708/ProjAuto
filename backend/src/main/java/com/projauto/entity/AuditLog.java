package com.projauto.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "audit_log")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @Column(name = "ACTION", nullable = false, length = 100)
    private String action; // e.g. CREATE_USER, UPDATE_PROJECT_STATUS, DELETE_TASK

    @Column(name = "ENTITY_TYPE", length = 50)
    private String entityType; // USER, ROLE, COMPANY, PROJECT, TASK, MENU, NOTIFICATION

    @Column(name = "ENTITY_ID")
    private Long entityId;

    @Column(name = "ENTITY_NAME", length = 200)
    private String entityName;

    @Column(name = "DESCRIPTION", length = 500)
    private String description;

    @Column(name = "PERFORMED_BY", nullable = false, length = 100)
    private String performedBy;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "PERFORMED_AT", nullable = false)
    private Date performedAt;

    @Column(name = "STATUS", length = 20)
    private String status = "SUCCESS"; // SUCCESS / FAILED
}
