package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CreateCountryRequest {
    private String countryName;
    private String countryCode;
    private Long regionId;
}
