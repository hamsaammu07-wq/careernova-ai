package com.careernova.dto.admin;

import java.time.Instant;

public record AdminRecruiterDto(
        Long id,
        String name,
        String email,
        String company,
        long jobsPosted,
        String status,
        Instant joinedDate
) {
}
