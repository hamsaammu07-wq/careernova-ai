package com.careernova.dto.admin;

import com.careernova.dto.company.CompanyDto;

import java.util.List;
import java.util.Map;

public record AdminDashboardDto(
        long totalCandidates,
        long totalRecruiters,
        long totalJobs,
        long activeJobs,
        long totalApplications,
        long aiAnalysesRun,
        Map<String, Long> companyStatistics,
        Map<String, Long> applicationStatusBreakdown,
        List<PlatformActivityDto> platformActivity,
        List<CompanyDto> recentCompanies
) {
}
