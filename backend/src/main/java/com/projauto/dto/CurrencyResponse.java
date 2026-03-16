package com.projauto.dto;

import lombok.Data;
import java.util.Date;

@Data
public class CurrencyResponse {
    private Long id;
    private String currencyCode;
    private String currencyName;
    private String symbol;
    private String countryName;
    private String status;
    private String createdBy;
    private Date createdDate;
    private String modifiedBy;
    private Date modifiedDate;
}
