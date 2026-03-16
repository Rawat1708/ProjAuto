package com.projauto.dto;

import lombok.Data;

@Data
public class ProjectListResponse {
    private Long id;
    private String projectName;
    private String projectCode;
    private String description;
    private String projectType;
    private String priority;
    private String startDate;
    private String endDate;
    private String projectStatus;
    private Long companyId;
    private String companyName;
    private long memberCount;
    private String createdBy;
    private String createdDate;
}
