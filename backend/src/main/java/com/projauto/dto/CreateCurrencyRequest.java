package com.projauto.dto;

import lombok.Data;

@Data
public class CreateCurrencyRequest {
    private String currencyCode;
    private String currencyName;
    private String symbol;
    private String countryName;
}
