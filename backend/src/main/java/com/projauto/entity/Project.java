package com.projauto.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "project", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"PROJECT_CODE"}),
        @UniqueConstraint(columnNames = {"PROJECT_NAME"})
})
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID", unique = true, nullable = false)
    private Long id;

    @Column(name = "PROJECT_NAME", unique = true, nullable = false, length = 150)
    private String projectName;

    @Column(name = "PROJECT_CODE", unique = true, nullable = false, length = 30)
    private String projectCode;

    @Column(name = "DESCRIPTION", length = 500)
    private String description;

    @Column(name = "PROJECT_TYPE", length = 30)
    private String projectType;   // INTERNAL / EXTERNAL / CLIENT

    @Column(name = "PRIORITY", length = 20)
    private String priority;      // LOW / MEDIUM / HIGH / CRITICAL

    @Column(name = "START_DATE")
    private LocalDate startDate;

    @Column(name = "END_DATE")
    private LocalDate endDate;

    @Column(name = "PROJECT_STATUS", length = 20)
    private String projectStatus = "ACTIVE"; // ACTIVE / INACTIVE / COMPLETED / ON_HOLD

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "COMPANY_ID")
    private Company company;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Set<ProjectMember> members = new HashSet<>();

    @Column(name = "CREATED_BY", length = 100)
    private String createdBy;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "CREATED_DATE")
    private Date createdDate;

    @Column(name = "MODIFIED_BY", length = 100)
    private String modifiedBy;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "MODIFIED_DATE")
    private Date modifiedDate;
}
