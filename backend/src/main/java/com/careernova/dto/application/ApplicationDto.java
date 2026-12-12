package com.careernova.dto.application;

import java.time.Instant;
import java.util.List;

public record ApplicationDto(
        Long id,
        Long jobId,
        String jobTitle,
        String company,
        String location,
        String status,
        int aiMatchScore,
        String statusNote,
        Instant appliedDate,
        List<ApplicationEventDto> timeline
) {
}
