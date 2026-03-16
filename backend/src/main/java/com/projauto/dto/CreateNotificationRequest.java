package com.projauto.dto;

import lombok.Data;

@Data
public class CreateNotificationRequest {
    private String title;
    private String message;
    private String notificationType; // INFO / WARNING / CRITICAL / MAINTENANCE
    private String expiryDate;        // ISO date string, optional
}
