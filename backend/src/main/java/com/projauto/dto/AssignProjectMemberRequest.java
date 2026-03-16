package com.projauto.dto;

import lombok.Data;

@Data
public class AssignProjectMemberRequest {
    private Long userId;
    private String memberRole;   // MANAGER / TEAM_LEAD / DEVELOPER / TESTER / ANALYST / OTHER
}
