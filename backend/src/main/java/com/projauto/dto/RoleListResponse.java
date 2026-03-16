package com.projauto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RoleListResponse {
    private Long id;
    private String roleName;
    private String roleType;
    private String roleStatus;
    private long userCount;
}
