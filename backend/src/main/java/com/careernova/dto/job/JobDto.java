package com.careernova.dto.job;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record JobDto(
        Long id,
        String title,
        String category,
        String company,
        Long companyId,
        String location,
        String workMode,
        String employmentType,
        String experience,
        String salary,
        List<String> skills,
        String description,
        List<String> responsibilities,
        List<String> requirements,
        LocalDate applicationDeadline,
        String status,
        long applicantsCount,
        Integer aiMatchScore,
        Instant postedDate
) {
}
