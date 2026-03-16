package com.projauto.dto;

import lombok.Data;

@Data
public class CreateActivityCategoryRequest {
    private String categoryCode;
    private String categoryName;
    private String description;
}
