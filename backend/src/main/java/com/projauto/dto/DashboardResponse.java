package com.projauto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DashboardResponse {
    private long totalUsers;
    private long activeUsers;
    private long inactiveUsers;
    private long totalRoles;
    private long enabledRoles;
    private long totalCompanies;
    private long activeCompanies;
    private long totalProjects;
    private long activeProjects;
    private long totalTasks;
    private long pendingTasks;     // TODO + IN_PROGRESS + REVIEW
    private String superAdminName;
    private Map<String, Object> additionalStats;
}
