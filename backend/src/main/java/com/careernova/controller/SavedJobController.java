package com.careernova.controller;

import com.careernova.dto.common.ApiResponse;
import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.job.JobDto;
import com.careernova.service.SavedJobService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/candidate/saved-jobs")
@PreAuthorize("hasRole('CANDIDATE')")
@RequiredArgsConstructor
public class SavedJobController {

    private final SavedJobService savedJobService;

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<JobDto>>> listSavedJobs(
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(savedJobService.getSavedJobs(pageable)));
    }

    @PostMapping("/{jobId}")
    public ResponseEntity<ApiResponse<JobDto>> saveJob(@PathVariable Long jobId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Job saved successfully.", savedJobService.saveJob(jobId)));
    }

    @DeleteMapping("/{jobId}")
    public ResponseEntity<ApiResponse<Void>> removeSavedJob(@PathVariable Long jobId) {
        savedJobService.removeSavedJob(jobId);
        return ResponseEntity.ok(ApiResponse.ok("Saved job removed.", null));
    }
}
