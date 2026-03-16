package com.projauto.dto;

import lombok.Data;

@Data
public class UpdateStatusRequest {
    private String status; // ENABLED or DISABLED
}
