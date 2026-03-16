package com.projauto.dto;

import lombok.Data;

@Data
public class TaskListResponse {
    private Long id;
    private String title;
    private String description;
    private String taskStatus;
    private String priority;
    private String dueDate;
    private Long projectId;
    private String projectName;
    private Long assignedToUserId;
    private String assignedToName;      // firstName + lastName
    private String assignedToLogin;
    private String createdBy;
    private String createdDate;
}
