package com.projauto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserListResponse {
    private Long id;
    private String userLoginName;
    private String firstName;
    private String lastName;
    private String emailId;
    private String mobileNumber;
    private String userStatus;
    private List<String> roles;
    private String lastLogin;
    private String createdDate;
}
