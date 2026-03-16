package com.projauto.dto;

import lombok.Data;

@Data
public class BranchListResponse {
    private Long id;
    private Long companyId;
    private String companyName;
    private String branchName;
    private String branchCode;
    private boolean isHeadOffice;
    private String picName;
    private String picEmailId;
    private String contactNumberOffice;
    private String contactNumberMobile;
    private String addressLine1;
    private String addressLine2;
    private String postalCode;
    private String branchStatus;
    private String createdBy;
    private String createdDate;
}
