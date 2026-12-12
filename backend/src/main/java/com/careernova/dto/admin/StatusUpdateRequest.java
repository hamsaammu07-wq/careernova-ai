package com.careernova.dto.admin;

import com.careernova.entity.AccountStatus;
import jakarta.validation.constraints.NotNull;

public record StatusUpdateRequest(
        @NotNull(message = "Status is required.")
        AccountStatus status
) {
}
