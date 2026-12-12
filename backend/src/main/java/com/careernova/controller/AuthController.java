package com.careernova.controller;

import com.careernova.dto.auth.AuthResponse;
import com.careernova.dto.auth.CandidateRegisterRequest;
import com.careernova.dto.auth.LoginRequest;
import com.careernova.dto.auth.RecruiterRegisterRequest;
import com.careernova.dto.auth.RegisterRequest;
import com.careernova.dto.auth.UserSummaryDto;
import com.careernova.dto.common.ApiResponse;
import com.careernova.entity.UserRole;
import com.careernova.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Account registered successfully.", authService.register(request)));
    }

    @PostMapping("/candidate/register")
    public ResponseEntity<ApiResponse<AuthResponse>> registerCandidate(
            @Valid @RequestBody CandidateRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Candidate registered successfully.", authService.registerCandidate(request)));
    }

    @PostMapping("/recruiter/register")
    public ResponseEntity<ApiResponse<AuthResponse>> registerRecruiter(
            @Valid @RequestBody RecruiterRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Recruiter registered successfully.", authService.registerRecruiter(request)));
    }

    @PostMapping("/candidate/login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginCandidate(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Signed in successfully.", authService.login(request, UserRole.CANDIDATE)));
    }

    @PostMapping("/recruiter/login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginRecruiter(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Signed in successfully.", authService.login(request, UserRole.RECRUITER)));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginAdmin(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Signed in successfully.", authService.login(request, UserRole.ADMIN)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginAny(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Signed in successfully.", authService.login(request, null)));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorizationHeader) {
        authService.logout(authorizationHeader);
        return ResponseEntity.ok(ApiResponse.ok("Signed out successfully.", null));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserSummaryDto>> me() {
        return ResponseEntity.ok(ApiResponse.ok(authService.getCurrentUser()));
    }
}
