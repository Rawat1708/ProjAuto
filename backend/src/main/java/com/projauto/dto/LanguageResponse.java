package com.projauto.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
public class LanguageResponse {
    private Long id;
    private String languageCode;
    private String languageName;
    private String nativeName;
    private String status;
    private String createdBy;
    private Date   createdDate;
    private String modifiedBy;
    private Date   modifiedDate;
}
