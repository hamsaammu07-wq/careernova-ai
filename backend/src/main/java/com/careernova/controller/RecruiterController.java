package com.careernova.controller;

import com.careernova.dto.application.ApplicationDto;
import com.careernova.dto.application.UpdateApplicationStatusRequest;
import com.careernova.dto.common.ApiResponse;
import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.company.CompanyDto;
import com.careernova.dto.company.CompanyUpdateRequest;
import com.careernova.dto.job.JobDto;
import com.careernova.dto.job.JobRequest;
import com.careernova.dto.recruiter.ApplicantSummaryDto;
import com.careernova.dto.recruiter.RecruiterDashboardDto;
import com.careernova.dto.recruiter.RecruiterProfileDto;
import com.careernova.dto.recruiter.RecruiterProfileUpdateRequest;
import com.careernova.entity.ApplicationStatus;
import com.careernova.service.CompanyService;
import com.careernova.service.JobService;
import com.careernova.service.RecruiterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recruiter")
@PreAuthorize("hasRole('RECRUITER')")
@RequiredArgsConstructor
public class RecruiterController {

    private final RecruiterService recruiterService;
    private final CompanyService companyService;
    private final JobService jobService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<RecruiterDashboardDto>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(recruiterService.getDashboard()));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<RecruiterProfileDto>> getProfile() {
        return ResponseEntity.ok(ApiResponse.ok(recruiterService.getCurrentProfile()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<RecruiterProfileDto>> updateProfile(
            @Valid @RequestBody RecruiterProfileUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Recruiter profile updated.", recruiterService.updateProfile(request)));
    }

    @GetMapping("/company")
    public ResponseEntity<ApiResponse<CompanyDto>> getCompany() {
        return ResponseEntity.ok(ApiResponse.ok(companyService.getRecruiterCompany()));
    }

    @PutMapping("/company")
    public ResponseEntity<ApiResponse<CompanyDto>> updateCompany(
            @Valid @RequestBody CompanyUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Company profile updated.", companyService.updateRecruiterCompany(request)));
    }

    @GetMapping("/jobs")
    public ResponseEntity<ApiResponse<PagedResponse<JobDto>>> listJobs(
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(jobService.getRecruiterJobs(pageable)));
    }

    @PostMapping("/jobs")
    public ResponseEntity<ApiResponse<JobDto>> createJob(@Valid @RequestBody JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Job created successfully.", jobService.createJob(request)));
    }

    @PutMapping("/jobs/{id}")
    public ResponseEntity<ApiResponse<JobDto>> updateJob(
            @PathVariable Long id,
            @Valid @RequestBody JobRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Job updated successfully.", jobService.updateJob(id, request)));
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.ok(ApiResponse.ok("Job deleted successfully.", null));
    }

    @GetMapping("/applicants")
    public ResponseEntity<ApiResponse<PagedResponse<ApplicantSummaryDto>>> listApplicants(
            @RequestParam(required = false) ApplicationStatus status,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(recruiterService.getApplicants(null, status, pageable)));
    }

    @GetMapping("/jobs/{jobId}/applicants")
    public ResponseEntity<ApiResponse<PagedResponse<ApplicantSummaryDto>>> listJobApplicants(
            @PathVariable Long jobId,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(recruiterService.getApplicants(jobId, null, pageable)));
    }

    @GetMapping("/candidates/{candidateId}")
    public ResponseEntity<ApiResponse<ApplicantSummaryDto>> getCandidateDetails(@PathVariable Long candidateId) {
        return ResponseEntity.ok(ApiResponse.ok(recruiterService.getCandidateDetails(candidateId)));
    }

    @PatchMapping("/applications/{applicationId}/status")
    public ResponseEntity<ApiResponse<ApplicationDto>> updateApplicationStatus(
            @PathVariable Long applicationId,
            @Valid @RequestBody UpdateApplicationStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Application status updated.",
                recruiterService.updateApplicationStatus(applicationId, request)
        ));
    }
}
