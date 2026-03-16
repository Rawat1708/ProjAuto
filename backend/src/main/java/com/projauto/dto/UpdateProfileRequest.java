package com.projauto.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String firstName;
    private String lastName;
    private String emailId;
    private String mobileNumber;
}
