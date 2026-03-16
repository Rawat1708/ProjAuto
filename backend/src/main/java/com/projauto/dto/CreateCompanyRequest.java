package com.projauto.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateCompanyRequest {
    @NotBlank
    private String companyName;
    @NotBlank
    private String companyCode;
    private String companyType;
    @NotBlank
    private String picName;
    @NotBlank
    private String picEmailId;
    @NotBlank
    private String picContactNumber;
    private String addressLine1;
    private String addressLine2;
    private String postalCode;
    private Long parentCompanyId;
}
