package com.projauto.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "project_member")
public class ProjectMember {

    @EmbeddedId
    private ProjectMemberId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PROJECT_ID", insertable = false, updatable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", insertable = false, updatable = false)
    private User user;

    @Column(name = "MEMBER_ROLE", length = 30)
    private String memberRole;  // MANAGER / TEAM_LEAD / DEVELOPER / TESTER / ANALYST / OTHER

    @Column(name = "MEMBER_STATUS", length = 20)
    private String memberStatus = "ACTIVE";  // ACTIVE / INACTIVE

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "ASSIGNED_DATE")
    private Date assignedDate;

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
