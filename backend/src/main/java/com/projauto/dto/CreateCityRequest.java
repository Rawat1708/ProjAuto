package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CreateCityRequest {
    private String cityName;
    private String cityCode;
    private Long stateId;
}
