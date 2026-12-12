package com.careernova.dto.recruiter;

public record RecruiterProfileDto(
        Long userId,
        String fullName,
        String email,
        String designation,
        String department,
        String phone,
        String linkedinUrl,
        Long companyId,
        String companyName
) {
}
