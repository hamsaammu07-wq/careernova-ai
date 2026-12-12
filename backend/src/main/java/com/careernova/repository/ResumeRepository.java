package com.careernova.repository;

import com.careernova.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByCandidateIdOrderByCreatedAtDesc(Long candidateId);

    Optional<Resume> findFirstByCandidateIdAndActiveTrueOrderByCreatedAtDesc(Long candidateId);
}
