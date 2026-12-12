package com.careernova.service;

import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.job.JobDto;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.Job;
import com.careernova.entity.SavedJob;
import com.careernova.entity.User;
import com.careernova.exception.ConflictException;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.SavedJobRepository;
import com.careernova.repository.UserRepository;
import com.careernova.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final JobService jobService;

    @Transactional(readOnly = true)
    public PagedResponse<JobDto> getSavedJobs(Pageable pageable) {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateId).orElse(null);
        Page<JobDto> page = savedJobRepository.findByCandidateId(candidateId, pageable)
                .map(saved -> jobService.toDto(saved.getJob(), profile));
        return PagedResponse.from(page);
    }

    @Transactional
    public JobDto saveJob(Long jobId) {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        if (savedJobRepository.existsByCandidateIdAndJobId(candidateId, jobId)) {
            throw new ConflictException("Job is already saved.");
        }
        User candidate = userRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found."));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        savedJobRepository.save(SavedJob.builder()
                .candidate(candidate)
                .job(job)
                .build());

        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateId).orElse(null);
        return jobService.toDto(job, profile);
    }

    @Transactional
    public void removeSavedJob(Long jobId) {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        SavedJob saved = savedJobRepository.findByCandidateIdAndJobId(candidateId, jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Saved job entry not found."));
        savedJobRepository.delete(saved);
    }
}
