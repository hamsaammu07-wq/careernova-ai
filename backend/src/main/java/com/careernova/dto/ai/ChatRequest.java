package com.careernova.dto.ai;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record ChatRequest(
        @NotBlank(message = "Message is required.")
        @Size(max = 1000, message = "Message must be 1000 characters or fewer.")
        String message,

        @Valid
        @Size(max = 10, message = "History cannot exceed 10 messages.")
        List<ChatHistoryItem> history
) {
}
