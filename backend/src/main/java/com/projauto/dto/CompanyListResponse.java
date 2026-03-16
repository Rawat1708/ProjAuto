package com.projauto.dto;

import lombok.Data;

@Data
public class CompanyListResponse {
    private Long id;
    private String companyName;
    private String companyCode;
    private String companyType;
    private String picName;
    private String picEmailId;
    private String picContactNumber;
    private String addressLine1;
    private String addressLine2;
    private String postalCode;
    private String companyStatus;
    private String parentCompanyName;
    private long branchCount;
    private long departmentCount;
    private String createdBy;
    private String createdDate;
}
