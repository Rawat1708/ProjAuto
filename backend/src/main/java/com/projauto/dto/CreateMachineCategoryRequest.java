package com.projauto.dto;

import lombok.Data;

@Data
public class CreateMachineCategoryRequest {
    private String categoryCode;
    private String categoryName;
    private String description;
}
