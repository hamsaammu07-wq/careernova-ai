package com.careernova.dto.ai;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatHistoryItem(
        @NotBlank
        @Size(max = 20)
        String role,

        @NotBlank
        @Size(max = 1000)
        String content
) {
}
