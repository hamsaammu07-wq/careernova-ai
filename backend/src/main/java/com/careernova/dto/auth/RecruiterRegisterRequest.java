package com.careernova.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RecruiterRegisterRequest(
        @NotBlank(message = "Full name is required.")
        @Size(max = 120, message = "Full name must not exceed 120 characters.")
        String fullName,

        @NotBlank(message = "Work email is required.")
        @Email(message = "Enter a valid work email address.")
        String email,

        @NotBlank(message = "Company name is required.")
        @Size(max = 160, message = "Company name must not exceed 160 characters.")
        String companyName,

        @NotBlank(message = "Designation is required.")
        @Size(max = 120, message = "Designation must not exceed 120 characters.")
        String designation,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters.")
        String password
) {
}
