package com.careernova.dto.company;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CompanyDto(
        Long id,
        String name,
        String industry,
        String location,
        String companySize,
        String website,
        String description,
        String status,
        long openRoles
) {
}
