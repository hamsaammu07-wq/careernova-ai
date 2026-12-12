package com.careernova.dto.ai;

import com.careernova.dto.job.JobDto;

import java.util.List;

public record ResumeImprovementDto(
        Long resumeId,
        String fileName,
        String analysisMode,
        String analysisLabel,
        List<String> missingSkills,
        List<String> improvementSuggestions,
        List<String> formattingSuggestions,
        List<JobDto> relevantJobs
) {
}
