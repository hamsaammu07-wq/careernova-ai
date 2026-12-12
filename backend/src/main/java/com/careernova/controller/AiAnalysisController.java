package com.careernova.controller;

import com.careernova.dto.ai.ResumeAnalysisDto;
import com.careernova.dto.ai.ResumeImprovementDto;
import com.careernova.dto.ai.SkillGapDto;
import com.careernova.dto.common.ApiResponse;
import com.careernova.service.AiAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/candidate/ai")
@PreAuthorize("hasRole('CANDIDATE')")
@RequiredArgsConstructor
public class AiAnalysisController {

    private final AiAnalysisService aiAnalysisService;

    @GetMapping("/resume-analysis")
    public ResponseEntity<ApiResponse<ResumeAnalysisDto>> getResumeAnalysis() {
        return ResponseEntity.ok(ApiResponse.ok(aiAnalysisService.analyzeLatestResume()));
    }

    @GetMapping("/resume-improvements")
    public ResponseEntity<ApiResponse<ResumeImprovementDto>> getResumeImprovements() {
        return ResponseEntity.ok(ApiResponse.ok(aiAnalysisService.getResumeImprovements()));
    }

    @GetMapping("/skill-gap")
    public ResponseEntity<ApiResponse<List<SkillGapDto>>> getSkillGapAnalysis(
            @RequestParam(required = false) String targetRole) {
        return ResponseEntity.ok(ApiResponse.ok(aiAnalysisService.analyzeSkillGaps(targetRole)));
    }
}
