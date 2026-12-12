package com.careernova.repository;

import com.careernova.entity.SavedJob;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {
    boolean existsByCandidateIdAndJobId(Long candidateId, Long jobId);

    Optional<SavedJob> findByCandidateIdAndJobId(Long candidateId, Long jobId);

    Page<SavedJob> findByCandidateId(Long candidateId, Pageable pageable);

    long countByCandidateId(Long candidateId);

    void deleteByJobId(Long jobId);
}
