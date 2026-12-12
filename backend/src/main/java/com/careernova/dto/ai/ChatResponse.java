package com.careernova.dto.ai;

import java.time.Instant;
import java.util.List;

public record ChatResponse(
        String reply,
        String analysisMode,
        String analysisLabel,
        List<String> suggestedPrompts,
        Instant timestamp
) {
}
