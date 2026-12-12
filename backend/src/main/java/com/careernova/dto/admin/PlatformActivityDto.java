package com.careernova.dto.admin;

import java.time.Instant;

public record PlatformActivityDto(
        String category,
        String title,
        String detail,
        Instant timestamp
) {
}
