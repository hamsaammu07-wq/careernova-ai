package com.careernova.service;

import com.careernova.dto.ai.MissingSkillDto;
import com.careernova.dto.ai.ResumeAnalysisDto;
import com.careernova.dto.ai.ResumeImprovementDto;
import com.careernova.dto.ai.SkillGapDto;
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

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiAnalysisService {

    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final JobRepository jobRepository;
    private final RecommendationService recommendationService;

    @Transactional(readOnly = true)
    public ResumeAnalysisDto analyzeLatestResume() {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        ResumeAnalysis analysis = resumeAnalysisRepository.findFirstByCandidateIdOrderByCreatedAtDesc(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("No uploaded resume analysis found. Upload a PDF resume first."));

        List<JobDto> recommendedJobs = recommendationService.getRecommendedJobsForCandidate(candidateId, 5);

        return new ResumeAnalysisDto(
                analysis.getResume().getId(),
                analysis.getResume().getFileName(),
                analysis.getResume().getCreatedAt(),
                analysis.getOverallScore(),
                analysis.getAtsCompatibility(),
                analysis.getKeywordCoverage(),
                analysis.getImpactScore(),
                analysis.getJobCompatibilityScore(),
                analysis.getAnalysisMode(),
                analysis.getAnalysisLabel(),
                SkillAnalyzerUtil.parseDelimitedList(analysis.getDetectedSkills()),
                SkillAnalyzerUtil.parseLines(analysis.getIdentifiedEducation()),
                SkillAnalyzerUtil.parseLines(analysis.getIdentifiedExperience()),
                SkillAnalyzerUtil.parseLines(analysis.getStrengths()),
                SkillAnalyzerUtil.parseLines(analysis.getImprovements()),
                SkillAnalyzerUtil.parseLines(analysis.getFormattingSuggestions()),
                SkillAnalyzerUtil.parseDelimitedList(analysis.getMissingSkills()),
                recommendedJobs
        );
    }

    @Transactional(readOnly = true)
    public ResumeImprovementDto getResumeImprovements() {
        ResumeAnalysisDto analysis = analyzeLatestResume();
        return new ResumeImprovementDto(
                analysis.resumeId(),
                analysis.fileName(),
                analysis.analysisMode(),
                analysis.analysisLabel(),
                analysis.missingSkills(),
                analysis.improvements(),
                analysis.formattingSuggestions(),
                analysis.recommendedJobs()
        );
    }

    @Transactional(readOnly = true)
    public List<SkillGapDto> analyzeSkillGaps(String targetCategory) {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));

        Set<String> candidateSkills = new LinkedHashSet<>(SkillAnalyzerUtil.parseDelimitedList(profile.getSkills()));
        candidateSkillRepository.findByCandidateProfileIdOrderBySkillNameAsc(profile.getId())
                .forEach(cs -> candidateSkills.add(cs.getSkillName()));
        resumeAnalysisRepository.findFirstByCandidateIdOrderByCreatedAtDesc(candidateId)
                .ifPresent(a -> candidateSkills.addAll(SkillAnalyzerUtil.parseDelimitedList(a.getDetectedSkills())));

        Set<String> candidateLower = candidateSkills.stream()
                .map(s -> s.toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());

        List<Job> activeJobs = jobRepository.findByStatus(JobStatus.ACTIVE);
        if (targetCategory != null && !targetCategory.isBlank()) {
            activeJobs = activeJobs.stream()
                    .filter(j -> j.getCategory().equalsIgnoreCase(targetCategory.trim())
                            || j.getTitle().toLowerCase(Locale.ROOT).contains(targetCategory.trim().toLowerCase(Locale.ROOT)))
                    .toList();
        }

        if (activeJobs.isEmpty()) {
            return List.of();
        }

        Map<String, List<Job>> byCategory = activeJobs.stream()
                .collect(Collectors.groupingBy(Job::getCategory, LinkedHashMap::new, Collectors.toList()));

        List<SkillGapDto> results = new ArrayList<>();
        for (Map.Entry<String, List<Job>> entry : byCategory.entrySet()) {
            Map<String, Long> skillFrequency = new LinkedHashMap<>();
            for (Job job : entry.getValue()) {
                for (String req : SkillAnalyzerUtil.parseDelimitedList(job.getRequiredSkills())) {
                    skillFrequency.merge(req, 1L, Long::sum);
                }
            }

            List<String> matched = new ArrayList<>();
            List<MissingSkillDto> missing = new ArrayList<>();

            skillFrequency.entrySet().stream()
                    .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                    .forEach(item -> {
                        String skillName = item.getKey();
                        String lower = skillName.toLowerCase(Locale.ROOT);
                        boolean hasSkill = candidateLower.stream().anyMatch(c -> c.contains(lower) || lower.contains(c));
                        if (hasSkill) {
                            matched.add(skillName);
                        } else {
                            String priority = item.getValue() >= Math.max(2, entry.getValue().size() / 2) ? "High" : "Medium";
                            missing.add(new MissingSkillDto(
                                    skillName,
                                    priority,
                                    "Requested across " + item.getValue() + " active " + entry.getKey() + " role(s)."
                            ));
                        }
                    });

            int total = matched.size() + missing.size();
            int readiness = total == 0 ? 100 : (int) Math.round((matched.size() * 100.0) / total);
            results.add(new SkillGapDto(entry.getKey(), readiness, matched, missing));
        }

        return results;
    }
}
