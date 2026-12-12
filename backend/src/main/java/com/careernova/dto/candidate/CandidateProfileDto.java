package com.careernova.dto.candidate;

import java.util.List;

public record CandidateProfileDto(
        Long userId,
        String fullName,
        String email,
        String phone,
        String location,
        String headline,
        int experienceYears,
        String expectedSalary,
        String preferredWorkMode,
        String portfolioUrl,
        String linkedinUrl,
        List<String> skills,
        String summary,
        boolean recruiterVisible,
        boolean jobAlertsEnabled,
        boolean aiDigestEnabled
) {
}
