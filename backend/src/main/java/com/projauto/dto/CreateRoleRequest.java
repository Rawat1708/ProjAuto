package com.projauto.dto;

import lombok.Data;

@Data
public class CreateRoleRequest {
    private String roleName;
    private String roleType; // INTERNAL or EXTERNAL
}
