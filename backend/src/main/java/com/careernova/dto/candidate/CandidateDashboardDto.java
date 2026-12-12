package com.careernova.dto.candidate;

import com.careernova.dto.ai.ResumeAnalysisDto;
import com.careernova.dto.application.ApplicationDto;
import com.careernova.dto.job.JobDto;

import java.util.List;
import java.util.Map;

public record CandidateDashboardDto(
        long totalApplications,
        long savedJobs,
        long shortlistedApplications,
        int profileCompletion,
        Map<String, Long> applicationStatusBreakdown,
        List<ApplicationDto> recentApplications,
        List<JobDto> recommendedJobs,
        ResumeAnalysisDto resumeAnalysis
) {
}
