package com.careernova.dto.recruiter;

import java.time.Instant;
import java.util.List;

public record ApplicantSummaryDto(
        Long candidateId,
        Long applicationId,
        String name,
        String email,
        String location,
        String experience,
        Long appliedJobId,
        String appliedJobTitle,
        int aiMatchScore,
        String status,
        Instant appliedDate,
        List<String> skills,
        String summary,
        String resumeFile
) {
}
