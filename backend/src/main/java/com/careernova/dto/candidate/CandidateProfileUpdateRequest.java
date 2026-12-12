package com.careernova.dto.candidate;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CandidateProfileUpdateRequest(
        @NotBlank(message = "Full name is required.")
        @Size(max = 120)
        String fullName,

        @Size(max = 40)
        String phone,

        @NotBlank(message = "Location is required.")
        @Size(max = 160)
        String location,

        @Size(max = 200)
        String headline,

        @Min(value = 0, message = "Experience years cannot be negative.")
        int experienceYears,

        @Size(max = 100)
        String expectedSalary,

        @Size(max = 40)
        String preferredWorkMode,

        @Size(max = 255)
        String portfolioUrl,

        @Size(max = 255)
        String linkedinUrl,

        List<String> skills,

        String summary
) {
}
