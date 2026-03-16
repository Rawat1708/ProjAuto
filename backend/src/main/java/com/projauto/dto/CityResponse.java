package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CityResponse {
    private Long id;
    private String cityName;
    private String cityCode;
    private String cityStatus;
    private Long stateId;
    private String stateName;
    private Long countryId;
    private String countryName;
    private String createdBy;
    private Date createdDate;
}
