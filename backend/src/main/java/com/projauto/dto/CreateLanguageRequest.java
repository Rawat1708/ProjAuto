package com.projauto.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateLanguageRequest {
    private String languageCode;
    private String languageName;
    private String nativeName;
}
