package com.careernova.controller;

import com.careernova.dto.candidate.CandidateDashboardDto;
import com.careernova.dto.candidate.CandidateProfileDto;
import com.careernova.dto.candidate.CandidateProfileUpdateRequest;
import com.careernova.dto.candidate.PasswordChangeRequest;
import com.careernova.dto.candidate.PreferencesUpdateRequest;
import com.careernova.dto.common.ApiResponse;
import com.careernova.service.CandidateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/candidate")
@PreAuthorize("hasRole('CANDIDATE')")
@RequiredArgsConstructor
public class CandidateController {

    private final CandidateService candidateService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<CandidateDashboardDto>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(candidateService.getDashboard()));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<CandidateProfileDto>> getProfile() {
        return ResponseEntity.ok(ApiResponse.ok(candidateService.getCurrentProfile()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<CandidateProfileDto>> updateProfile(
            @Valid @RequestBody CandidateProfileUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Candidate profile updated.", candidateService.updateProfile(request)));
    }

    @PutMapping("/settings/preferences")
    public ResponseEntity<ApiResponse<CandidateProfileDto>> updatePreferences(
            @RequestBody PreferencesUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Preferences updated.", candidateService.updatePreferences(request)));
    }

    @PutMapping("/settings/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@Valid @RequestBody PasswordChangeRequest request) {
        candidateService.changePassword(request);
        return ResponseEntity.ok(ApiResponse.ok("Password updated successfully.", null));
    }
}
