package com.projauto.dto;

import lombok.Data;

@Data
public class RegisterSuperAdminRequest {
    private String username;
    private String password;
    private String email;
    private String firstName;
    private String lastName;
    private String mobileNumber;
}
