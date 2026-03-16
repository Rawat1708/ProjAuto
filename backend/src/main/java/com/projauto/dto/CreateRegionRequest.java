package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CreateRegionRequest {
    private String regionName;
    private String regionCode;
}
