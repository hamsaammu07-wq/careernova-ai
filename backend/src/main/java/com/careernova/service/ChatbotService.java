package com.careernova.service;

import com.careernova.dto.ai.ChatRequest;
import com.careernova.dto.ai.ChatResponse;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.Job;
import com.careernova.entity.JobStatus;
import com.careernova.entity.ResumeAnalysis;
import com.careernova.entity.UserRole;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.ResumeAnalysisRepository;
import com.careernova.repository.UserRepository;
import com.careernova.security.UserPrincipal;
import com.careernova.util.SkillAnalyzerUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final ExternalAiService externalAiService;
    private final JobRepository jobRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public ChatResponse reply(ChatRequest request) {
        String message = request.message().trim();
        UserPrincipal principal = resolvePrincipal().orElse(null);

        List<Job> activeJobs = jobRepository.findByStatus(JobStatus.ACTIVE);
        CandidateProfile candidateProfile = (principal != null && principal.getRole() == UserRole.CANDIDATE)
                ? candidateProfileRepository.findByUserId(principal.getId()).orElse(null)
                : null;
        ResumeAnalysis latestAnalysis = (principal != null && principal.getRole() == UserRole.CANDIDATE)
                ? resumeAnalysisRepository.findFirstByCandidateIdOrderByCreatedAtDesc(principal.getId()).orElse(null)
                : null;

        String context = buildContextSummary(principal, activeJobs, candidateProfile, latestAnalysis);

        Optional<String> externalReply = externalAiService.generateCareerChatReply(
                message,
                request.history(),
                context
        );

        String analysisMode = externalReply.isPresent() ? "EXTERNAL_AI" : "RULE_BASED";
        String analysisLabel = externalReply.isPresent()
                ? "AI-Powered Assistant (" + externalAiService.getModelName() + ")"
                : "Rule-Based Assistant (External AI service not configured or unavailable)";

        String finalReply = externalReply.orElseGet(() ->
                generateRuleBasedReply(message, principal, activeJobs, candidateProfile, latestAnalysis));

        return new ChatResponse(
                finalReply,
                analysisMode,
                analysisLabel,
                buildSuggestedPrompts(principal),
                Instant.now()
        );
    }

    private Optional<UserPrincipal> resolvePrincipal() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal principal) {
            return Optional.of(principal);
        }
        return Optional.empty();
    }

    private String buildContextSummary(
            UserPrincipal principal,
            List<Job> activeJobs,
            CandidateProfile candidateProfile,
            ResumeAnalysis latestAnalysis) {
        String topTitles = activeJobs.stream()
                .limit(5)
                .map(j -> j.getTitle() + " (" + j.getLocation() + ")")
                .collect(Collectors.joining(", "));

        StringBuilder sb = new StringBuilder();
        sb.append("Active jobs count: ").append(activeJobs.size()).append(". ");
        if (!topTitles.isBlank()) {
            sb.append("Sample active jobs: ").append(topTitles).append(". ");
        }

        if (principal == null) {
            sb.append("User is an unauthenticated public visitor.");
            return sb.toString();
        }

        sb.append("User role: ").append(principal.getRole().name())
                .append(", name: ").append(principal.getFullName()).append(". ");

        if (principal.getRole() == UserRole.CANDIDATE && candidateProfile != null) {
            sb.append("Candidate skills: ").append(candidateProfile.getSkills() == null ? "none listed" : candidateProfile.getSkills())
                    .append(", experience years: ").append(candidateProfile.getExperienceYears()).append(". ");
            if (latestAnalysis != null) {
                sb.append("Latest resume score: ").append(latestAnalysis.getOverallScore())
                        .append("/100, ATS: ").append(latestAnalysis.getAtsCompatibility())
                        .append("%, missing skills: ").append(latestAnalysis.getMissingSkills()).append(". ");
            }
        } else if (principal.getRole() == UserRole.RECRUITER) {
            long posted = jobRepository.countByRecruiterId(principal.getId());
            long applicants = jobApplicationRepository.countByJobRecruiterId(principal.getId());
            sb.append("Recruiter posted jobs: ").append(posted)
                    .append(", total applicants: ").append(applicants).append(". ");
        } else if (principal.getRole() == UserRole.ADMIN) {
            sb.append("Platform totals - Candidates: ")
                    .append(userRepository.countByRole(UserRole.CANDIDATE))
                    .append(", Recruiters: ")
                    .append(userRepository.countByRole(UserRole.RECRUITER))
                    .append(", Applications: ")
                    .append(jobApplicationRepository.count()).append(". ");
        }

        return sb.toString();
    }

    private String generateRuleBasedReply(
            String message,
            UserPrincipal principal,
            List<Job> activeJobs,
            CandidateProfile candidateProfile,
            ResumeAnalysis latestAnalysis) {
        String lower = message.toLowerCase(Locale.ROOT);

        if (lower.contains("resume") || lower.contains("ats") || lower.contains("cv")) {
            if (principal != null && principal.getRole() == UserRole.CANDIDATE) {
                if (latestAnalysis != null) {
                    String missing = latestAnalysis.getMissingSkills() == null || latestAnalysis.getMissingSkills().isBlank()
                            ? "none flagged"
                            : latestAnalysis.getMissingSkills();
                    return String.format(
                            "Your latest uploaded resume scored %d/100 (ATS structure: %d%%, job compatibility: %d%%). "
                                    + "Top skills to consider strengthening: %s. Visit AI Resume Analyzer for detailed formatting and bullet suggestions.",
                            latestAnalysis.getOverallScore(),
                            latestAnalysis.getAtsCompatibility(),
                            latestAnalysis.getJobCompatibilityScore(),
                            missing
                    );
                }
                return "You have not uploaded a PDF resume yet. Open Resume Upload in your Candidate sidebar to upload a PDF (up to 5 MB) for Apache PDFBox extraction and ATS scoring.";
            }
            return "CareerNova AI validates PDF resumes, extracts text with Apache PDFBox, evaluates ATS structure and keyword coverage, and calculates job compatibility scores inside the Candidate portal.";
        }

        if (lower.contains("skill") || lower.contains("gap") || lower.contains("learn")) {
            if (candidateProfile != null && candidateProfile.getSkills() != null && !candidateProfile.getSkills().isBlank()) {
                List<String> skills = SkillAnalyzerUtil.parseDelimitedList(candidateProfile.getSkills());
                String gapHint = (latestAnalysis != null && latestAnalysis.getMissingSkills() != null && !latestAnalysis.getMissingSkills().isBlank())
                        ? "Recommended skills to add from market demand: " + latestAnalysis.getMissingSkills() + "."
                        : "Compare your current stack against target openings in the Skill Gap Analysis page.";
                return "Your profile lists " + skills.size() + " skills (" + String.join(", ", skills.stream().limit(6).toList()) + "). " + gapHint;
            }
            return "Add your core technical skills in Candidate Profile and open Skill Gap Analysis to compare your strengths against live employer requirements.";
        }

        if (lower.contains("job") || lower.contains("opening") || lower.contains("recommend") || lower.contains("role") || lower.contains("hiring")) {
            if (activeJobs.isEmpty()) {
                return "There are currently 0 active job postings in the database. Recruiters can publish openings from the Recruiter Portal, and candidates can browse new roles on the Find Jobs page.";
            }
            String sample = activeJobs.stream()
                    .limit(3)
                    .map(j -> j.getTitle() + " at " + j.getCompany().getName() + " (" + j.getLocation() + ")")
                    .collect(Collectors.joining("; "));
            return "There are currently " + activeJobs.size() + " active job opening(s) on CareerNova AI, including: "
                    + sample + ". Open Find Jobs or AI Recommendations to filter by skills, work mode, and location.";
        }

        if (lower.contains("apply") || lower.contains("application") || lower.contains("status") || lower.contains("track")) {
            if (principal != null && principal.getRole() == UserRole.CANDIDATE) {
                long apps = jobApplicationRepository.countByCandidateId(principal.getId());
                return "You currently have " + apps + " submitted application(s). Track employer stage transitions (APPLIED, UNDER_REVIEW, SHORTLISTED, SELECTED, REJECTED) on your Candidate Dashboard or Application Tracking page.";
            }
            if (principal != null && principal.getRole() == UserRole.RECRUITER) {
                long apps = jobApplicationRepository.countByJobRecruiterId(principal.getId());
                return "Your job postings currently have " + apps + " total application(s). Open Recent Applicants or Application Management to shortlist candidates.";
            }
            return "Candidates can apply to active jobs in one click after signing in and monitor real-time status timelines across APPLIED, UNDER_REVIEW, SHORTLISTED, SELECTED, and REJECTED.";
        }

        if (principal != null && principal.getRole() == UserRole.ADMIN) {
            return String.format(
                    "Platform snapshot: %d candidates, %d recruiters, %d active jobs, and %d total applications. Use Manage Companies to verify pending employer accounts.",
                    userRepository.countByRole(UserRole.CANDIDATE),
                    userRepository.countByRole(UserRole.RECRUITER),
                    activeJobs.size(),
                    jobApplicationRepository.count()
            );
        }

        return "Welcome to the CareerNova AI Assistant! Ask me about active jobs (" + activeJobs.size()
                + " live opening(s)), ATS PDF resume scoring, skill gap analysis, or how to track applications.";
    }

    private List<String> buildSuggestedPrompts(UserPrincipal principal) {
        List<String> prompts = new ArrayList<>();
        if (principal == null || principal.getRole() == UserRole.CANDIDATE) {
            prompts.add("What active jobs are available?");
            prompts.add("How is my resume ATS score?");
            prompts.add("What skills should I improve?");
            prompts.add("How do I track my applications?");
        } else if (principal.getRole() == UserRole.RECRUITER) {
            prompts.add("Summarize my applicant pipeline");
            prompts.add("How many active jobs are live?");
        } else {
            prompts.add("Give me a platform summary");
            prompts.add("How many active jobs are live?");
        }
        return prompts;
    }
}
