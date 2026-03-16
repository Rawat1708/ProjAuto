package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegionResponse {
    private Long id;
    private String regionName;
    private String regionCode;
    private String regionStatus;
    private String createdBy;
    private Date createdDate;
}
