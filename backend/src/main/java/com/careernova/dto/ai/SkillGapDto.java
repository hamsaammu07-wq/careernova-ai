package com.careernova.dto.ai;

import java.util.List;

public record SkillGapDto(
        String targetRole,
        int readiness,
        List<String> matchedSkills,
        List<MissingSkillDto> missingSkills
) {
}
