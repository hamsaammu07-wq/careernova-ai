package com.careernova.service;

import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.job.JobDto;
import com.careernova.dto.job.JobRequest;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.Job;
import com.careernova.entity.JobCategory;
import com.careernova.entity.JobStatus;
import com.careernova.entity.RecruiterProfile;
import com.careernova.entity.UserRole;
import com.careernova.exception.BadRequestException;
import com.careernova.exception.ForbiddenException;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.ApplicationEventRepository;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.JobCategoryRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.RecruiterProfileRepository;
import com.careernova.repository.SavedJobRepository;
import com.careernova.security.UserPrincipal;
import com.careernova.util.SecurityUtils;
import com.careernova.util.SkillAnalyzerUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final JobCategoryRepository jobCategoryRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final ApplicationEventRepository applicationEventRepository;
    private final SavedJobRepository savedJobRepository;

    @Transactional(readOnly = true)
    public PagedResponse<JobDto> searchPublicJobs(
            String query, String location, String category, String workMode,
            String employmentType, String experience, Pageable pageable) {
        CandidateProfile candidate = resolveCurrentCandidateProfile().orElse(null);
        Page<JobDto> page = jobRepository
                .searchJobs(
                        JobStatus.ACTIVE,
                        blankToNull(category),
                        blankToNull(workMode),
                        blankToNull(employmentType),
                        blankToNull(experience),
                        blankToNull(location),
                        blankToNull(query),
                        pageable
                )
                .map(job -> toDto(job, candidate));
        return PagedResponse.from(page);
    }

    @Transactional(readOnly = true)
    public JobDto getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
        CandidateProfile candidate = resolveCurrentCandidateProfile().orElse(null);
        return toDto(job, candidate);
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobDto> getRecruiterJobs(Pageable pageable) {
        Long recruiterId = SecurityUtils.requireCurrentUserId();
        Page<JobDto> page = jobRepository.findByRecruiterId(recruiterId, pageable)
                .map(job -> toDto(job, null));
        return PagedResponse.from(page);
    }

    @Transactional
    public JobDto createJob(JobRequest request) {
        Long recruiterId = SecurityUtils.requireCurrentUserId();
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));

        String categoryKey = request.category().trim();
        JobCategory resolvedCategory = jobCategoryRepository
                .findBySlugIgnoreCaseOrNameIgnoreCase(categoryKey, categoryKey)
                .orElse(null);

        Job job = Job.builder()
                .company(recruiter.getCompany())
                .recruiter(recruiter.getUser())
                .jobCategory(resolvedCategory)
                .category(resolvedCategory != null ? resolvedCategory.getSlug() : categoryKey)
                .title(request.title().trim())
                .location(request.location().trim())
                .workMode(request.workMode().trim())
                .employmentType(blankToNull(request.employmentType()) != null ? request.employmentType().trim() : "Full-Time")
                .experienceRange(request.experience().trim())
                .minExperienceYears(SkillAnalyzerUtil.parseMinExperienceYears(request.experience()))
                .salaryRange(request.salary().trim())
                .requiredSkills(SkillAnalyzerUtil.joinComma(request.skills()))
                .description(request.description().trim())
                .responsibilities(SkillAnalyzerUtil.joinLines(request.responsibilities()))
                .requirements(SkillAnalyzerUtil.joinLines(request.requirements()))
                .applicationDeadline(request.applicationDeadline())
                .status(parseStatus(request.status()))
                .build();

        return toDto(jobRepository.save(job), null);
    }

    @Transactional
    public JobDto updateJob(Long id, JobRequest request) {
        Long recruiterId = SecurityUtils.requireCurrentUserId();
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
        if (!job.getRecruiter().getId().equals(recruiterId)) {
            throw new ForbiddenException("You can only modify your own job postings.");
        }

        String categoryKey = request.category().trim();
        JobCategory resolvedCategory = jobCategoryRepository
                .findBySlugIgnoreCaseOrNameIgnoreCase(categoryKey, categoryKey)
                .orElse(null);

        job.setTitle(request.title().trim());
        job.setJobCategory(resolvedCategory);
        job.setCategory(resolvedCategory != null ? resolvedCategory.getSlug() : categoryKey);
        job.setLocation(request.location().trim());
        job.setWorkMode(request.workMode().trim());
        if (blankToNull(request.employmentType()) != null) {
            job.setEmploymentType(request.employmentType().trim());
        }
        job.setExperienceRange(request.experience().trim());
        job.setMinExperienceYears(SkillAnalyzerUtil.parseMinExperienceYears(request.experience()));
        job.setSalaryRange(request.salary().trim());
        job.setRequiredSkills(SkillAnalyzerUtil.joinComma(request.skills()));
        job.setDescription(request.description().trim());
        job.setResponsibilities(SkillAnalyzerUtil.joinLines(request.responsibilities()));
        job.setRequirements(SkillAnalyzerUtil.joinLines(request.requirements()));
        job.setApplicationDeadline(request.applicationDeadline());
        if (blankToNull(request.status()) != null) {
            job.setStatus(parseStatus(request.status()));
        }

        return toDto(jobRepository.save(job), null);
    }

    @Transactional
    public void deleteJob(Long id) {
        Long recruiterId = SecurityUtils.requireCurrentUserId();
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
        if (!job.getRecruiter().getId().equals(recruiterId)) {
            throw new ForbiddenException("You can only delete your own job postings.");
        }
        applicationEventRepository.deleteByApplicationJobId(id);
        jobApplicationRepository.deleteByJobId(id);
        savedJobRepository.deleteByJobId(id);
        jobRepository.delete(job);
    }

    public JobDto toDto(Job job, CandidateProfile candidate) {
        List<String> requiredSkills = SkillAnalyzerUtil.parseDelimitedList(job.getRequiredSkills());
        Integer matchScore = null;
        if (candidate != null) {
            List<String> candidateSkills = SkillAnalyzerUtil.parseDelimitedList(candidate.getSkills());
            matchScore = SkillAnalyzerUtil.calculateMatchScore(
                    candidateSkills,
                    requiredSkills,
                    candidate.getExperienceYears(),
                    job.getMinExperienceYears()
            );
        }

        long applicantsCount = jobApplicationRepository.countByJobId(job.getId());
        return new JobDto(
                job.getId(),
                job.getTitle(),
                job.getCategory(),
                job.getCompany().getName(),
                job.getCompany().getId(),
                job.getLocation(),
                job.getWorkMode(),
                job.getEmploymentType(),
                job.getExperienceRange(),
                job.getSalaryRange(),
                requiredSkills,
                job.getDescription(),
                SkillAnalyzerUtil.parseDelimitedList(job.getResponsibilities()),
                SkillAnalyzerUtil.parseDelimitedList(job.getRequirements()),
                job.getApplicationDeadline(),
                job.getStatus().name(),
                applicantsCount,
                matchScore,
                job.getCreatedAt()
        );
    }

    private Optional<CandidateProfile> resolveCurrentCandidateProfile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal
                && principal.getRole() == UserRole.CANDIDATE) {
            return candidateProfileRepository.findByUserId(principal.getId());
        }
        return Optional.empty();
    }

    private JobStatus parseStatus(String raw) {
        if (raw == null || raw.isBlank()) {
            return JobStatus.ACTIVE;
        }
        try {
            return JobStatus.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Unsupported job status: " + raw);
        }
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
