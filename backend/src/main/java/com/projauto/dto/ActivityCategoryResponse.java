package com.projauto.dto;

import lombok.Data;
import java.util.Date;

@Data
public class ActivityCategoryResponse {
    private Long id;
    private String categoryCode;
    private String categoryName;
    private String description;
    private String status;
    private String createdBy;
    private Date createdDate;
    private String modifiedBy;
    private Date modifiedDate;
}
