package com.projauto.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateBranchRequest {
    @NotBlank
    private String branchName;
    @NotBlank
    private String branchCode;
    private boolean isHeadOffice;
    private String picName;
    private String picEmailId;
    private String contactNumberOffice;
    private String contactNumberMobile;
    private String addressLine1;
    private String addressLine2;
    private String postalCode;
}
