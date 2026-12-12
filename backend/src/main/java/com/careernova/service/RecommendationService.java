package com.careernova.service;

import com.careernova.dto.job.JobDto;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.CandidateSkill;
import com.careernova.entity.Job;
import com.careernova.entity.JobStatus;
import com.careernova.entity.ResumeAnalysis;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.CandidateSkillRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.ResumeAnalysisRepository;
import com.careernova.util.SecurityUtils;
import com.careernova.util.SkillAnalyzerUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final JobRepository jobRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final JobService jobService;

    @Transactional(readOnly = true)
    public List<JobDto> getRecommendedJobs(int limit) {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        return getRecommendedJobsForCandidate(candidateId, limit);
    }

    @Transactional(readOnly = true)
    public List<JobDto> getRecommendedJobsForCandidate(Long candidateId, int limit) {
        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));

        Set<String> candidateSkills = new LinkedHashSet<>(SkillAnalyzerUtil.parseDelimitedList(profile.getSkills()));
        candidateSkillRepository.findByCandidateProfileIdOrderBySkillNameAsc(profile.getId())
                .forEach(cs -> candidateSkills.add(cs.getSkillName()));

        ResumeAnalysis latestAnalysis = resumeAnalysisRepository
                .findFirstByCandidateIdOrderByCreatedAtDesc(candidateId)
                .orElse(null);

        if (latestAnalysis != null) {
            candidateSkills.addAll(SkillAnalyzerUtil.parseDelimitedList(latestAnalysis.getDetectedSkills()));
        }

        List<String> education = latestAnalysis != null
                ? SkillAnalyzerUtil.parseLines(latestAnalysis.getIdentifiedEducation())
                : SkillAnalyzerUtil.extractEducation(profile.getSummary());

        List<Job> activeJobs = jobRepository.findByStatus(JobStatus.ACTIVE);
        int maxResults = Math.max(1, Math.min(limit, 50));

        return activeJobs.stream()
                .map(job -> {
                    JobDto base = jobService.toDto(job, profile);
                    int enrichedScore = SkillAnalyzerUtil.calculateMatchScore(
                            candidateSkills,
                            base.skills(),
                            profile.getExperienceYears(),
                            job.getMinExperienceYears(),
                            education,
                            base.requirements()
                    );
                    return new JobDto(
                            base.id(),
                            base.title(),
                            base.category(),
                            base.company(),
                            base.companyId(),
                            base.location(),
                            base.workMode(),
                            base.employmentType(),
                            base.experience(),
                            base.salary(),
                            base.skills(),
                            base.description(),
                            base.responsibilities(),
                            base.requirements(),
                            base.applicationDeadline(),
                            base.status(),
                            base.applicantsCount(),
                            enrichedScore,
                            base.postedDate()
                    );
                })
                .sorted(Comparator.comparingInt((JobDto dto) -> dto.aiMatchScore() == null ? 0 : dto.aiMatchScore()).reversed())
                .limit(maxResults)
                .toList();
    }
}
