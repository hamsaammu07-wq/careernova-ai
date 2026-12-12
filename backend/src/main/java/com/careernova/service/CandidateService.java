package com.careernova.service;

import com.careernova.dto.ai.ResumeAnalysisDto;
import com.careernova.dto.application.ApplicationDto;
import com.careernova.dto.candidate.CandidateDashboardDto;
import com.careernova.dto.candidate.CandidateProfileDto;
import com.careernova.dto.candidate.CandidateProfileUpdateRequest;
import com.careernova.dto.candidate.PasswordChangeRequest;
import com.careernova.dto.candidate.PreferencesUpdateRequest;
import com.careernova.dto.job.JobDto;
import com.careernova.entity.ApplicationStatus;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.CandidateSkill;
import com.careernova.entity.User;
import com.careernova.exception.BadRequestException;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.CandidateSkillRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.ResumeAnalysisRepository;
import com.careernova.repository.SavedJobRepository;
import com.careernova.repository.UserRepository;
import com.careernova.util.SecurityUtils;
import com.careernova.util.SkillAnalyzerUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CandidateService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final ApplicationService applicationService;
    private final RecommendationService recommendationService;
    private final AiAnalysisService aiAnalysisService;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public CandidateDashboardDto getDashboard() {
        Long userId = SecurityUtils.requireCurrentUserId();
        CandidateProfile profile = candidateProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));

        long totalApplications = jobApplicationRepository.countByCandidateId(userId);
        long savedJobs = savedJobRepository.countByCandidateId(userId);
        long shortlistedApplications = jobApplicationRepository.countByCandidateIdAndStatusIn(
                userId, List.of(ApplicationStatus.SHORTLISTED, ApplicationStatus.SELECTED)
        );

        Map<String, Long> statusBreakdown = new LinkedHashMap<>();
        for (ApplicationStatus status : ApplicationStatus.values()) {
            statusBreakdown.put(status.name(), jobApplicationRepository.countByCandidateIdAndStatus(userId, status));
        }

        List<ApplicationDto> recentApplications = jobApplicationRepository
                .findByCandidateId(userId, PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(applicationService::toDto)
                .getContent();

        List<JobDto> recommendedJobs = recommendationService.getRecommendedJobsForCandidate(userId, 6);

        ResumeAnalysisDto resumeAnalysis = null;
        if (resumeAnalysisRepository.findFirstByCandidateIdOrderByCreatedAtDesc(userId).isPresent()) {
            resumeAnalysis = aiAnalysisService.analyzeLatestResume();
        }

        int profileCompletion = calculateProfileCompletion(profile, resumeAnalysis != null);

        return new CandidateDashboardDto(
                totalApplications,
                savedJobs,
                shortlistedApplications,
                profileCompletion,
                statusBreakdown,
                recentApplications,
                recommendedJobs,
                resumeAnalysis
        );
    }

    private int calculateProfileCompletion(CandidateProfile profile, boolean hasResume) {
        int completed = 0;
        int total = 7;
        if (profile.getUser().getFullName() != null && !profile.getUser().getFullName().isBlank()) completed++;
        if (profile.getLocation() != null && !profile.getLocation().isBlank()) completed++;
        if (profile.getHeadline() != null && !profile.getHeadline().isBlank()) completed++;
        if (profile.getPhone() != null && !profile.getPhone().isBlank()) completed++;
        if (profile.getSummary() != null && !profile.getSummary().isBlank()) completed++;
        if (!candidateSkillRepository.findByCandidateProfileIdOrderBySkillNameAsc(profile.getId()).isEmpty()
                || (profile.getSkills() != null && !profile.getSkills().isBlank())) completed++;
        if (hasResume) completed++;
        return (int) Math.round((completed * 100.0) / total);
    }

    @Transactional(readOnly = true)
    public CandidateProfileDto getCurrentProfile() {
        Long userId = SecurityUtils.requireCurrentUserId();
        CandidateProfile profile = candidateProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        return toDto(profile);
    }

    @Transactional
    public CandidateProfileDto updateProfile(CandidateProfileUpdateRequest request) {
        Long userId = SecurityUtils.requireCurrentUserId();
        CandidateProfile profile = candidateProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));

        User user = profile.getUser();
        user.setFullName(request.fullName().trim());
        userRepository.save(user);

        List<String> normalizedSkills = request.skills() == null
                ? List.of()
                : request.skills().stream().map(String::trim).filter(s -> !s.isEmpty()).distinct().toList();

        profile.setPhone(request.phone());
        profile.setLocation(request.location().trim());
        profile.setHeadline(request.headline());
        profile.setExperienceYears(request.experienceYears());
        profile.setExpectedSalary(request.expectedSalary());
        profile.setPreferredWorkMode(request.preferredWorkMode());
        profile.setPortfolioUrl(request.portfolioUrl());
        profile.setLinkedinUrl(request.linkedinUrl());
        profile.setSkills(SkillAnalyzerUtil.joinComma(normalizedSkills));
        profile.setSummary(request.summary());

        CandidateProfile saved = candidateProfileRepository.save(profile);
        candidateSkillRepository.deleteByCandidateProfileId(saved.getId());
        for (String skillName : normalizedSkills) {
            candidateSkillRepository.save(CandidateSkill.builder()
                    .candidateProfile(saved)
                    .skillName(skillName)
                    .build());
        }

        return toDto(saved);
    }

    @Transactional
    public CandidateProfileDto updatePreferences(PreferencesUpdateRequest request) {
        Long userId = SecurityUtils.requireCurrentUserId();
        CandidateProfile profile = candidateProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        profile.setRecruiterVisible(request.recruiterVisible());
        profile.setJobAlertsEnabled(request.jobAlertsEnabled());
        profile.setAiDigestEnabled(request.aiDigestEnabled());
        return toDto(candidateProfileRepository.save(profile));
    }

    @Transactional
    public void changePassword(PasswordChangeRequest request) {
        Long userId = SecurityUtils.requireCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    public CandidateProfileDto toDto(CandidateProfile profile) {
        User user = profile.getUser();
        List<String> skills = candidateSkillRepository.findByCandidateProfileIdOrderBySkillNameAsc(profile.getId())
                .stream()
                .map(CandidateSkill::getSkillName)
                .toList();
        if (skills.isEmpty()) {
            skills = SkillAnalyzerUtil.parseDelimitedList(profile.getSkills());
        }

        return new CandidateProfileDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                profile.getPhone(),
                profile.getLocation(),
                profile.getHeadline(),
                profile.getExperienceYears(),
                profile.getExpectedSalary(),
                profile.getPreferredWorkMode(),
                profile.getPortfolioUrl(),
                profile.getLinkedinUrl(),
                skills,
                profile.getSummary(),
                profile.isRecruiterVisible(),
                profile.isJobAlertsEnabled(),
                profile.isAiDigestEnabled()
        );
    }
}
