package com.careernova.service;

import com.careernova.dto.application.ApplicationDto;
import com.careernova.dto.application.UpdateApplicationStatusRequest;
import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.job.JobDto;
import com.careernova.dto.recruiter.ApplicantSummaryDto;
import com.careernova.dto.recruiter.RecruiterDashboardDto;
import com.careernova.dto.recruiter.RecruiterProfileDto;
import com.careernova.dto.recruiter.RecruiterProfileUpdateRequest;
import com.careernova.entity.ApplicationEvent;
import com.careernova.entity.ApplicationStatus;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.JobApplication;
import com.careernova.entity.JobStatus;
import com.careernova.entity.NotificationType;
import com.careernova.entity.RecruiterProfile;
import com.careernova.entity.User;
import com.careernova.exception.ForbiddenException;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.ApplicationEventRepository;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.RecruiterProfileRepository;
import com.careernova.repository.UserRepository;
import com.careernova.util.SecurityUtils;
import com.careernova.util.SkillAnalyzerUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RecruiterService {

    private final RecruiterProfileRepository recruiterProfileRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ApplicationEventRepository eventRepository;
    private final NotificationService notificationService;
    private final ApplicationService applicationService;
    private final JobService jobService;

    @Transactional(readOnly = true)
    public RecruiterDashboardDto getDashboard() {
        Long recruiterId = SecurityUtils.requireCurrentUserId();
        long totalPostedJobs = jobRepository.countByRecruiterId(recruiterId);
        long activeJobs = jobRepository.countByRecruiterIdAndStatus(recruiterId, JobStatus.ACTIVE);
        long totalApplicants = applicationRepository.countByJobRecruiterId(recruiterId);
        long shortlistedCandidates = applicationRepository.countByJobRecruiterIdAndStatusIn(
                recruiterId, List.of(ApplicationStatus.SHORTLISTED, ApplicationStatus.SELECTED)
        );

        Map<String, Long> statusBreakdown = new LinkedHashMap<>();
        for (ApplicationStatus status : ApplicationStatus.values()) {
            statusBreakdown.put(status.name(), applicationRepository.countByJobRecruiterIdAndStatus(recruiterId, status));
        }

        List<JobDto> postedJobs = jobRepository
                .findByRecruiterId(recruiterId, PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(job -> jobService.toDto(job, null))
                .getContent();

        List<ApplicantSummaryDto> recentApplications = applicationRepository
                .findByJobRecruiterId(recruiterId, PageRequest.of(0, 12, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(this::toApplicantSummary)
                .getContent();

        return new RecruiterDashboardDto(
                totalPostedJobs,
                activeJobs,
                totalApplicants,
                shortlistedCandidates,
                statusBreakdown,
                postedJobs,
                recentApplications
        );
    }

    @Transactional(readOnly = true)
    public RecruiterProfileDto getCurrentProfile() {
        Long userId = SecurityUtils.requireCurrentUserId();
        RecruiterProfile profile = recruiterProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        return toProfileDto(profile);
    }

    @Transactional
    public RecruiterProfileDto updateProfile(RecruiterProfileUpdateRequest request) {
        Long userId = SecurityUtils.requireCurrentUserId();
        RecruiterProfile profile = recruiterProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));

        User user = profile.getUser();
        user.setFullName(request.fullName().trim());
        userRepository.save(user);

        profile.setDesignation(request.designation().trim());
        profile.setDepartment(request.department());
        profile.setPhone(request.phone());
        profile.setLinkedinUrl(request.linkedinUrl());

        return toProfileDto(recruiterProfileRepository.save(profile));
    }

    @Transactional(readOnly = true)
    public PagedResponse<ApplicantSummaryDto> getApplicants(Long jobId, ApplicationStatus status, Pageable pageable) {
        Long recruiterId = SecurityUtils.requireCurrentUserId();
        Page<JobApplication> page;
        if (jobId != null) {
            page = applicationRepository.findByJobIdAndJobRecruiterId(jobId, recruiterId, pageable);
        } else if (status != null) {
            page = applicationRepository.findByJobRecruiterIdAndStatus(recruiterId, status, pageable);
        } else {
            page = applicationRepository.findByJobRecruiterId(recruiterId, pageable);
        }
        return PagedResponse.from(page.map(this::toApplicantSummary));
    }

    @Transactional(readOnly = true)
    public ApplicantSummaryDto getCandidateDetails(Long candidateId) {
        Long recruiterId = SecurityUtils.requireCurrentUserId();
        List<JobApplication> matchingApps = applicationRepository
                .findByJobRecruiterId(recruiterId, Pageable.unpaged())
                .stream()
                .filter(app -> app.getCandidate().getId().equals(candidateId))
                .toList();

        if (matchingApps.isEmpty()) {
            throw new ResourceNotFoundException("Candidate not found in your applicant pipeline.");
        }
        return toApplicantSummary(matchingApps.get(0));
    }

    @Transactional
    public ApplicationDto updateApplicationStatus(Long applicationId, UpdateApplicationStatusRequest request) {
        Long recruiterId = SecurityUtils.requireCurrentUserId();
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (!application.getJob().getRecruiter().getId().equals(recruiterId)) {
            throw new ForbiddenException("You can only update applications for your own job postings.");
        }

        application.setStatus(request.status());
        String note = (request.note() != null && !request.note().isBlank())
                ? request.note().trim()
                : "Application status updated to " + request.status().name();
        application.setStatusNote(note);

        JobApplication updated = applicationRepository.save(application);

        eventRepository.save(ApplicationEvent.builder()
                .application(updated)
                .stage("Status: " + request.status().name())
                .note(note)
                .build());

        NotificationType notifType = switch (request.status()) {
            case APPLIED -> NotificationType.APPLIED;
            case UNDER_REVIEW -> NotificationType.UNDER_REVIEW;
            case SHORTLISTED -> NotificationType.SHORTLISTED;
            case REJECTED -> NotificationType.REJECTED;
            case SELECTED -> NotificationType.SELECTED;
        };

        notificationService.createNotification(
                application.getCandidate(),
                "Application Update: " + application.getJob().getTitle(),
                "Your application status is now " + request.status().name() + ".",
                notifType
        );

        return applicationService.toDto(updated);
    }

    public ApplicantSummaryDto toApplicantSummary(JobApplication app) {
        User candidateUser = app.getCandidate();
        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateUser.getId()).orElse(null);

        String location = profile != null ? profile.getLocation() : "Not specified";
        String experience = profile != null ? profile.getExperienceYears() + " yrs" : "0 yrs";
        List<String> skills = profile != null
                ? SkillAnalyzerUtil.parseDelimitedList(profile.getSkills())
                : List.of();
        String summary = profile != null ? profile.getSummary() : null;
        String resumeFile = app.getResume() != null ? app.getResume().getFileName() : null;

        return new ApplicantSummaryDto(
                candidateUser.getId(),
                app.getId(),
                candidateUser.getFullName(),
                candidateUser.getEmail(),
                location,
                experience,
                app.getJob().getId(),
                app.getJob().getTitle(),
                app.getAiMatchScore(),
                app.getStatus().name(),
                app.getCreatedAt(),
                skills,
                summary,
                resumeFile
        );
    }

    private RecruiterProfileDto toProfileDto(RecruiterProfile profile) {
        return new RecruiterProfileDto(
                profile.getUser().getId(),
                profile.getUser().getFullName(),
                profile.getUser().getEmail(),
                profile.getDesignation(),
                profile.getDepartment(),
                profile.getPhone(),
                profile.getLinkedinUrl(),
                profile.getCompany().getId(),
                profile.getCompany().getName()
        );
    }
}
