package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StateResponse {
    private Long id;
    private String stateName;
    private String stateCode;
    private String stateStatus;
    private Long countryId;
    private String countryName;
    private Long regionId;
    private String regionName;
    private String createdBy;
    private Date createdDate;
}
