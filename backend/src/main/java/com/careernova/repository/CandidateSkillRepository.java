package com.careernova.repository;

import com.careernova.entity.CandidateSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CandidateSkillRepository extends JpaRepository<CandidateSkill, Long> {
    List<CandidateSkill> findByCandidateProfileIdOrderBySkillNameAsc(Long candidateProfileId);

    void deleteByCandidateProfileId(Long candidateProfileId);
}
