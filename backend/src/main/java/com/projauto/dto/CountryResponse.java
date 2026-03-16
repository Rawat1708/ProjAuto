package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CountryResponse {
    private Long id;
    private String countryName;
    private String countryCode;
    private String countryStatus;
    private Long regionId;
    private String regionName;
    private String createdBy;
    private Date createdDate;
}
