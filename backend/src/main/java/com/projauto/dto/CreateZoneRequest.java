package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CreateZoneRequest {
    private String zoneName;
    private String zoneCode;
}
