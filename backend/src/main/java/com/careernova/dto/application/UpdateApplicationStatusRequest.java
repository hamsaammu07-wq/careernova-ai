package com.careernova.dto.application;

import com.careernova.entity.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateApplicationStatusRequest(
        @NotNull(message = "Application status is required.")
        ApplicationStatus status,

        @Size(max = 500, message = "Note must not exceed 500 characters.")
        String note
) {
}
