package com.careernova.dto.recruiter;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RecruiterProfileUpdateRequest(
        @NotBlank(message = "Full name is required.")
        @Size(max = 120)
        String fullName,

        @NotBlank(message = "Designation is required.")
        @Size(max = 120)
        String designation,

        @Size(max = 120)
        String department,

        @Size(max = 40)
        String phone,

        @Size(max = 255)
        String linkedinUrl
) {
}
