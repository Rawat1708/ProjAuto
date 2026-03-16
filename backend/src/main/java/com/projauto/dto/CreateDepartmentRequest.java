package com.projauto.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateDepartmentRequest {
    @NotBlank
    private String departmentName;
    @NotBlank
    private String departmentCode;
    private String departmentType;
}
