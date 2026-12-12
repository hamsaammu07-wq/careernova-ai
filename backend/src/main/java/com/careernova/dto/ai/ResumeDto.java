package com.careernova.dto.ai;

import java.time.Instant;
import java.util.List;

public record ResumeDto(
        Long id,
        String fileName,
        String contentType,
        long fileSize,
        int overallScore,
        int atsCompatibility,
        int keywordCoverage,
        int impactScore,
        List<String> detectedSkills,
        boolean active,
        Instant uploadedAt
) {
}
