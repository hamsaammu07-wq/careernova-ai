package com.careernova.controller;

import com.careernova.dto.admin.AdminCandidateDto;
import com.careernova.dto.admin.AdminDashboardDto;
import com.careernova.dto.admin.AdminRecruiterDto;
import com.careernova.dto.admin.PlatformStatisticsDto;
import com.careernova.dto.admin.StatusUpdateRequest;
import com.careernova.dto.common.ApiResponse;
import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.company.CompanyDto;
import com.careernova.dto.job.JobDto;
import com.careernova.dto.recruiter.ApplicantSummaryDto;
import com.careernova.entity.AccountStatus;
import com.careernova.entity.JobStatus;
import com.careernova.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardDto>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getDashboard()));
    }

    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<PlatformStatisticsDto>> getStatistics() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getStatistics()));
    }

    @GetMapping("/candidates")
    public ResponseEntity<ApiResponse<PagedResponse<AdminCandidateDto>>> listCandidates(
            @RequestParam(required = false) AccountStatus status,
            @PageableDefault(size = 15, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getCandidates(status, pageable)));
    }

    @PatchMapping("/candidates/{id}/status")
    public ResponseEntity<ApiResponse<AdminCandidateDto>> updateCandidateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Candidate status updated.", adminService.updateCandidateStatus(id, request.status())));
    }

    @GetMapping("/recruiters")
    public ResponseEntity<ApiResponse<PagedResponse<AdminRecruiterDto>>> listRecruiters(
            @RequestParam(required = false) AccountStatus status,
            @PageableDefault(size = 15, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getRecruiters(status, pageable)));
    }

    @PatchMapping("/recruiters/{id}/status")
    public ResponseEntity<ApiResponse<AdminRecruiterDto>> updateRecruiterStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Recruiter status updated.", adminService.updateRecruiterStatus(id, request.status())));
    }

    @GetMapping("/companies")
    public ResponseEntity<ApiResponse<PagedResponse<CompanyDto>>> listCompanies(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) AccountStatus status,
            @PageableDefault(size = 15, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getCompanies(query, status, pageable)));
    }

    @PatchMapping("/companies/{id}/status")
    public ResponseEntity<ApiResponse<CompanyDto>> updateCompanyStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Company status updated.", adminService.updateCompanyStatus(id, request.status())));
    }

    @GetMapping("/jobs")
    public ResponseEntity<ApiResponse<PagedResponse<JobDto>>> listJobs(
            @RequestParam(required = false) JobStatus status,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 15, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getJobs(status, query, pageable)));
    }

    @PatchMapping("/jobs/{id}/status")
    public ResponseEntity<ApiResponse<JobDto>> updateJobStatus(
            @PathVariable Long id,
            @RequestParam JobStatus status) {
        return ResponseEntity.ok(ApiResponse.ok("Job status updated.", adminService.updateJobStatus(id, status)));
    }

    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<PagedResponse<ApplicantSummaryDto>>> listApplications(
            @PageableDefault(size = 15, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getApplications(pageable)));
    }
}
