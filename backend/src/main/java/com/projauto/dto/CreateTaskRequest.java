package com.projauto.dto;

import lombok.Data;

@Data
public class CreateTaskRequest {
    private String title;
    private String description;
    private String priority;     // LOW / MEDIUM / HIGH / CRITICAL
    private String dueDate;      // ISO date string yyyy-MM-dd
    private Long assignedToUserId;
}
