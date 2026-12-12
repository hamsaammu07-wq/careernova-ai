package com.careernova.service;

import com.careernova.dto.application.ApplicationDto;
import com.careernova.dto.application.ApplicationEventDto;
import com.careernova.dto.application.ApplyJobRequest;
import com.careernova.dto.common.PagedResponse;
import com.careernova.entity.ApplicationEvent;
import com.careernova.entity.ApplicationStatus;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.Job;
import com.careernova.entity.JobApplication;
import com.careernova.entity.JobStatus;
import com.careernova.entity.NotificationType;
import com.careernova.entity.Resume;
import com.careernova.entity.User;
import com.careernova.exception.BadRequestException;
import com.careernova.exception.ConflictException;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.ApplicationEventRepository;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.ResumeRepository;
import com.careernova.repository.UserRepository;
import com.careernova.util.SecurityUtils;
import com.careernova.util.SkillAnalyzerUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final ApplicationEventRepository eventRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final ResumeRepository resumeRepository;
    private final NotificationService notificationService;

    @Transactional
    public ApplicationDto applyToJob(Long jobId, ApplyJobRequest request) {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        if (applicationRepository.existsByJobIdAndCandidateId(jobId, candidateId)) {
            throw new ConflictException("You have already applied to this job.");
        }

        User candidate = userRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found."));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        if (job.getStatus() != JobStatus.ACTIVE) {
            throw new BadRequestException("This job posting is closed and no longer accepting applications.");
        }
        if (job.getApplicationDeadline() != null && job.getApplicationDeadline().isBefore(LocalDate.now())) {
            throw new BadRequestException("The application deadline for this job has passed.");
        }

        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateId).orElse(null);
        Resume activeResume = resumeRepository.findFirstByCandidateIdAndActiveTrueOrderByCreatedAtDesc(candidateId).orElse(null);

        List<String> candidateSkills = profile == null ? List.of() : SkillAnalyzerUtil.parseDelimitedList(profile.getSkills());
        int experienceYears = profile == null ? 0 : profile.getExperienceYears();
        int matchScore = SkillAnalyzerUtil.calculateMatchScore(
                candidateSkills,
                SkillAnalyzerUtil.parseDelimitedList(job.getRequiredSkills()),
                experienceYears,
                job.getMinExperienceYears()
        );

        JobApplication saved = applicationRepository.save(JobApplication.builder()
                .job(job)
                .candidate(candidate)
                .resume(activeResume)
                .coverNote(request == null ? null : request.coverNote())
                .status(ApplicationStatus.APPLIED)
                .aiMatchScore(matchScore)
                .statusNote("Application submitted and queued for recruiter review.")
                .build());

        eventRepository.save(ApplicationEvent.builder()
                .application(saved)
                .stage("APPLIED")
                .note("Profile and skill match (" + matchScore + "%) transmitted.")
                .build());

        notificationService.createNotification(
                candidate,
                "Application Submitted",
                "Your application for " + job.getTitle() + " at " + job.getCompany().getName() + " was received.",
                NotificationType.APPLIED
        );

        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ApplicationDto> getCandidateApplications(ApplicationStatus status, Pageable pageable) {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        Page<JobApplication> page = status == null
                ? applicationRepository.findByCandidateId(candidateId, pageable)
                : applicationRepository.findByCandidateIdAndStatus(candidateId, status, pageable);
        return PagedResponse.from(page.map(this::toDto));
    }

    @Transactional(readOnly = true)
    public ApplicationDto getCandidateApplicationById(Long applicationId) {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        JobApplication application = applicationRepository.findByIdAndCandidateId(applicationId, candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        return toDto(application);
    }

    public ApplicationDto toDto(JobApplication application) {
        List<ApplicationEventDto> timeline = eventRepository
                .findByApplicationIdOrderByCreatedAtAsc(application.getId())
                .stream()
                .map(ev -> new ApplicationEventDto(ev.getStage(), ev.getNote(), ev.getCreatedAt()))
                .toList();

        Job job = application.getJob();
        return new ApplicationDto(
                application.getId(),
                job.getId(),
                job.getTitle(),
                job.getCompany().getName(),
                job.getLocation(),
                application.getStatus().name(),
                application.getAiMatchScore(),
                application.getStatusNote(),
                application.getCreatedAt(),
                timeline
        );
    }
}
