package com.projauto.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CreateStateRequest {
    private String stateName;
    private String stateCode;
    private Long countryId;
}
