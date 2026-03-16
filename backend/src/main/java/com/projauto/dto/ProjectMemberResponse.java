package com.projauto.dto;

import lombok.Data;

@Data
public class ProjectMemberResponse {
    private Long userId;
    private String userLoginName;
    private String firstName;
    private String lastName;
    private String emailId;
    private String mobileNumber;
    private String memberRole;
    private String memberStatus;
    private String assignedDate;
}
