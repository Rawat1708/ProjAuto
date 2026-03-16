package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ZoneResponse {
    private Long id;
    private String zoneName;
    private String zoneCode;
    private String zoneStatus;
    private String createdBy;
    private Date createdDate;
}
