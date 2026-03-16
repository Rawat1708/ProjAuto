package com.projauto.dto;

import lombok.Data;

@Data
public class CreateUomRequest {
    private String uomCode;
    private String uomName;
    private String abbreviation;
    private Long uomCategoryId;
}
