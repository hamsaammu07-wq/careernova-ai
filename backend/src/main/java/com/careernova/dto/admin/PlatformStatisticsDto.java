package com.careernova.dto.admin;

public record PlatformStatisticsDto(
        long totalCandidates,
        long totalRecruiters,
        long verifiedCompanies,
        long activeJobs,
        long totalApplications,
        long aiAnalysesRun
) {
}
