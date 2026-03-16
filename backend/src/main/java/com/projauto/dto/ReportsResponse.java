package com.projauto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportsResponse {

    // Task status breakdown
    private long tasksTodo;
    private long tasksInProgress;
    private long tasksInReview;
    private long tasksDone;
    private long tasksCancelled;
    private long tasksTotal;

    // Project status breakdown
    private long projectsActive;
    private long projectsInactive;
    private long projectsCompleted;
    private long projectsOnHold;
    private long projectsTotal;

    // User stats
    private long usersTotal;
    private long usersEnabled;
    private long usersDisabled;

    // Company stats
    private long companiesTotal;
    private long companiesActive;

    // Per-project task breakdown
    private List<ProjectTaskStat> projectTaskStats;

    // Top assignees by task count
    private List<UserTaskStat> userTaskStats;

    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectTaskStat {
        private Long projectId;
        private String projectName;
        private String projectStatus;
        private long totalTasks;
        private long doneTasks;
        private long pendingTasks;
        private int completionPercent; // 0–100
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserTaskStat {
        private Long userId;
        private String userDisplayName;
        private String userLogin;
        private long totalAssigned;
        private long doneCount;
    }
}
