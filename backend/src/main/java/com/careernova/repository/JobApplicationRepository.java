package com.careernova.repository;

import com.careernova.entity.ApplicationStatus;
import com.careernova.entity.JobApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.Optional;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);

    Optional<JobApplication> findByIdAndCandidateId(Long id, Long candidateId);

    long countByJobId(Long jobId);

    long countByCandidateId(Long candidateId);

    long countByCandidateIdAndStatus(Long candidateId, ApplicationStatus status);

    long countByCandidateIdAndStatusIn(Long candidateId, Collection<ApplicationStatus> statuses);

    long countByJobRecruiterId(Long recruiterId);

    long countByJobRecruiterIdAndStatus(Long recruiterId, ApplicationStatus status);

    long countByJobRecruiterIdAndStatusIn(Long recruiterId, Collection<ApplicationStatus> statuses);

    long countByStatus(ApplicationStatus status);

    Page<JobApplication> findByCandidateId(Long candidateId, Pageable pageable);

    Page<JobApplication> findByCandidateIdAndStatus(Long candidateId, ApplicationStatus status, Pageable pageable);

    Page<JobApplication> findByJobRecruiterId(Long recruiterId, Pageable pageable);

    Page<JobApplication> findByJobIdAndJobRecruiterId(Long jobId, Long recruiterId, Pageable pageable);

    Page<JobApplication> findByJobRecruiterIdAndStatus(Long recruiterId, ApplicationStatus status, Pageable pageable);

    void deleteByJobId(Long jobId);
}
