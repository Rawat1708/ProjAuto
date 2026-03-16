package com.projauto.dto;

import lombok.Data;
import java.util.Date;

@Data
public class UomResponse {
    private Long id;
    private String uomCode;
    private String uomName;
    private String abbreviation;
    private Long uomCategoryId;
    private String uomCategoryName;
    private String status;
    private String createdBy;
    private Date createdDate;
    private String modifiedBy;
    private Date modifiedDate;
}
