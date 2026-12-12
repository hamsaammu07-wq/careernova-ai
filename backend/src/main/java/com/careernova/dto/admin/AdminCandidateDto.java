package com.careernova.dto.admin;

import java.time.Instant;

public record AdminCandidateDto(
        Long id,
        String fullName,
        String email,
        String location,
        int experienceYears,
        String status,
        Instant joinedDate
) {
}
