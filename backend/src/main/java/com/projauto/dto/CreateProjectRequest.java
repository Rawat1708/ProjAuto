package com.projauto.dto;

import lombok.Data;

@Data
public class CreateProjectRequest {
    private String projectName;
    private String projectCode;
    private String description;
    private String projectType;   // INTERNAL / EXTERNAL / CLIENT
    private String priority;      // LOW / MEDIUM / HIGH / CRITICAL
    private String startDate;     // ISO date string yyyy-MM-dd
    private String endDate;       // ISO date string yyyy-MM-dd
    private Long companyId;
}
