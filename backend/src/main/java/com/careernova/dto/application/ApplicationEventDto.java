package com.careernova.dto.application;

import java.time.Instant;

public record ApplicationEventDto(
        String stage,
        String note,
        Instant timestamp
) {
}
