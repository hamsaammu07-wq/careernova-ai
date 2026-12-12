package com.careernova.dto.recruiter;

import com.careernova.dto.job.JobDto;

import java.util.List;
import java.util.Map;

public record RecruiterDashboardDto(
        long totalPostedJobs,
        long activeJobs,
        long totalApplicants,
        long shortlistedCandidates,
        Map<String, Long> applicationStatusBreakdown,
        List<JobDto> postedJobs,
        List<ApplicantSummaryDto> recentApplications
) {
}
