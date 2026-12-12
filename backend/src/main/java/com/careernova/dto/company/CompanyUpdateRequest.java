package com.careernova.dto.company;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CompanyUpdateRequest(
        @NotBlank(message = "Company name is required.")
        @Size(max = 160)
        String name,

        @NotBlank(message = "Industry is required.")
        @Size(max = 120)
        String industry,

        @NotBlank(message = "Headquarters location is required.")
        @Size(max = 160)
        String location,

        @Size(max = 80)
        String companySize,

        @Size(max = 255)
        String website,

        @NotBlank(message = "Company description is required.")
        String description
) {
}
