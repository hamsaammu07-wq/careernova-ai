package com.careernova.dto.notification;

import java.time.Instant;

public record NotificationDto(
        Long id,
        String title,
        String message,
        String type,
        boolean read,
        Instant createdAt
) {
}
