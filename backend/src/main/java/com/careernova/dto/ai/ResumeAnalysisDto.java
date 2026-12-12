package com.careernova.dto.ai;

import com.careernova.dto.job.JobDto;

import java.time.Instant;
import java.util.List;

public record ResumeAnalysisDto(
        Long resumeId,
        String fileName,
        Instant uploadedAt,
        int overallScore,
        int atsCompatibility,
        int keywordCoverage,
        int impactMetricsScore,
        int jobCompatibilityScore,
        String analysisMode,
        String analysisLabel,
        List<String> detectedSkills,
        List<String> identifiedEducation,
        List<String> identifiedExperience,
        List<String> strengths,
        List<String> improvements,
        List<String> formattingSuggestions,
        List<String> missingSkills,
        List<JobDto> recommendedJobs
) {
}
