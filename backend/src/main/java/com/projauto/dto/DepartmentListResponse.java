package com.projauto.dto;

import lombok.Data;

@Data
public class DepartmentListResponse {
    private Long id;
    private Long companyId;
    private String companyName;
    private String departmentName;
    private String departmentCode;
    private String departmentType;
    private String departmentStatus;
    private String createdBy;
    private String createdDate;
}
