package com.careernova.service;

import com.careernova.dto.admin.AdminCandidateDto;
import com.careernova.dto.admin.AdminDashboardDto;
import com.careernova.dto.admin.AdminRecruiterDto;
import com.careernova.dto.admin.PlatformActivityDto;
import com.careernova.dto.admin.PlatformStatisticsDto;
import com.careernova.dto.common.PagedResponse;
import com.careernova.dto.company.CompanyDto;
import com.careernova.dto.job.JobDto;
import com.careernova.dto.recruiter.ApplicantSummaryDto;
import com.careernova.entity.AccountStatus;
import com.careernova.entity.ApplicationStatus;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.Company;
import com.careernova.entity.Job;
import com.careernova.entity.JobStatus;
import com.careernova.entity.RecruiterProfile;
import com.careernova.entity.User;
import com.careernova.entity.UserRole;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.CompanyRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.RecruiterProfileRepository;
import com.careernova.repository.ResumeAnalysisRepository;
import com.careernova.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CompanyService companyService;
    private final JobService jobService;
    private final RecruiterService recruiterService;

    @Transactional(readOnly = true)
    public AdminDashboardDto getDashboard() {
        long totalCandidates = userRepository.countByRole(UserRole.CANDIDATE);
        long totalRecruiters = userRepository.countByRole(UserRole.RECRUITER);
        long totalJobs = jobRepository.count();
        long activeJobs = jobRepository.countByStatus(JobStatus.ACTIVE);
        long totalApplications = applicationRepository.count();
        long aiAnalysesRun = resumeAnalysisRepository.count();

        Map<String, Long> companyStatistics = new LinkedHashMap<>();
        companyStatistics.put("VERIFIED", companyRepository.countByStatus(AccountStatus.VERIFIED));
        companyStatistics.put("PENDING", companyRepository.countByStatus(AccountStatus.PENDING));
        companyStatistics.put("SUSPENDED", companyRepository.countByStatus(AccountStatus.SUSPENDED));

        Map<String, Long> applicationStatusBreakdown = new LinkedHashMap<>();
        for (ApplicationStatus status : ApplicationStatus.values()) {
            applicationStatusBreakdown.put(status.name(), applicationRepository.countByStatus(status));
        }

        List<PlatformActivityDto> activity = new ArrayList<>();
        userRepository.findAll(PageRequest.of(0, 4, Sort.by(Sort.Direction.DESC, "createdAt")))
                .forEach(user -> activity.add(new PlatformActivityDto(
                        "USER",
                        user.getRole().name() + " Registered",
                        user.getFullName() + " (" + user.getEmail() + ")",
                        user.getCreatedAt()
                )));
        jobRepository.findAll(PageRequest.of(0, 4, Sort.by(Sort.Direction.DESC, "createdAt")))
                .forEach(job -> activity.add(new PlatformActivityDto(
                        "JOB",
                        "Job Posted: " + job.getTitle(),
                        job.getCompany().getName() + " • " + job.getLocation(),
                        job.getCreatedAt()
                )));
        applicationRepository.findAll(PageRequest.of(0, 4, Sort.by(Sort.Direction.DESC, "createdAt")))
                .forEach(app -> activity.add(new PlatformActivityDto(
                        "APPLICATION",
                        "Application: " + app.getStatus().name(),
                        app.getCandidate().getFullName() + " → " + app.getJob().getTitle(),
                        app.getCreatedAt()
                )));

        activity.sort(Comparator.comparing(PlatformActivityDto::timestamp).reversed());
        List<PlatformActivityDto> recentActivity = activity.stream().limit(10).toList();

        List<CompanyDto> recentCompanies = companyRepository
                .findAll(PageRequest.of(0, 8, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(companyService::toDto)
                .getContent();

        return new AdminDashboardDto(
                totalCandidates,
                totalRecruiters,
                totalJobs,
                activeJobs,
                totalApplications,
                aiAnalysesRun,
                companyStatistics,
                applicationStatusBreakdown,
                recentActivity,
                recentCompanies
        );
    }

    @Transactional(readOnly = true)
    public PlatformStatisticsDto getStatistics() {
        return new PlatformStatisticsDto(
                userRepository.countByRole(UserRole.CANDIDATE),
                userRepository.countByRole(UserRole.RECRUITER),
                companyRepository.countByStatus(AccountStatus.VERIFIED),
                jobRepository.countByStatus(JobStatus.ACTIVE),
                applicationRepository.count(),
                resumeAnalysisRepository.count()
        );
    }

    @Transactional(readOnly = true)
    public PagedResponse<AdminCandidateDto> getCandidates(AccountStatus status, Pageable pageable) {
        Page<User> users = status == null
                ? userRepository.findByRole(UserRole.CANDIDATE, pageable)
                : userRepository.findByRoleAndStatus(UserRole.CANDIDATE, status, pageable);

        return PagedResponse.from(users.map(user -> {
            CandidateProfile profile = candidateProfileRepository.findByUserId(user.getId()).orElse(null);
            return new AdminCandidateDto(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    profile != null ? profile.getLocation() : "Not specified",
                    profile != null ? profile.getExperienceYears() : 0,
                    user.getStatus().name(),
                    user.getCreatedAt()
            );
        }));
    }

    @Transactional(readOnly = true)
    public PagedResponse<AdminRecruiterDto> getRecruiters(AccountStatus status, Pageable pageable) {
        Page<User> users = status == null
                ? userRepository.findByRole(UserRole.RECRUITER, pageable)
                : userRepository.findByRoleAndStatus(UserRole.RECRUITER, status, pageable);

        return PagedResponse.from(users.map(user -> {
            RecruiterProfile profile = recruiterProfileRepository.findByUserId(user.getId()).orElse(null);
            long jobsPosted = jobRepository.countByRecruiterId(user.getId());
            return new AdminRecruiterDto(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    profile != null ? profile.getCompany().getName() : "Unassigned",
                    jobsPosted,
                    user.getStatus().name(),
                    user.getCreatedAt()
            );
        }));
    }

    @Transactional(readOnly = true)
    public PagedResponse<CompanyDto> getCompanies(String query, AccountStatus status, Pageable pageable) {
        return companyService.getPublicCompanies(query, null, status, pageable);
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobDto> getJobs(JobStatus status, String query, Pageable pageable) {
        Page<Job> page = jobRepository.searchJobs(status, null, null, null, null, null,
                (query == null || query.isBlank()) ? null : query.trim(), pageable);
        return PagedResponse.from(page.map(job -> jobService.toDto(job, null)));
    }

    @Transactional(readOnly = true)
    public PagedResponse<ApplicantSummaryDto> getApplications(Pageable pageable) {
        return PagedResponse.from(applicationRepository.findAll(pageable).map(recruiterService::toApplicantSummary));
    }

    @Transactional
    public AdminCandidateDto updateCandidateStatus(Long userId, AccountStatus status) {
        User user = userRepository.findById(userId)
                .filter(u -> u.getRole() == UserRole.CANDIDATE)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found with id: " + userId));
        user.setStatus(status);
        User saved = userRepository.save(user);
        CandidateProfile profile = candidateProfileRepository.findByUserId(saved.getId()).orElse(null);
        return new AdminCandidateDto(
                saved.getId(),
                saved.getFullName(),
                saved.getEmail(),
                profile != null ? profile.getLocation() : "Not specified",
                profile != null ? profile.getExperienceYears() : 0,
                saved.getStatus().name(),
                saved.getCreatedAt()
        );
    }

    @Transactional
    public AdminRecruiterDto updateRecruiterStatus(Long userId, AccountStatus status) {
        User user = userRepository.findById(userId)
                .filter(u -> u.getRole() == UserRole.RECRUITER)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found with id: " + userId));
        user.setStatus(status);
        User saved = userRepository.save(user);
        RecruiterProfile profile = recruiterProfileRepository.findByUserId(saved.getId()).orElse(null);
        return new AdminRecruiterDto(
                saved.getId(),
                saved.getFullName(),
                saved.getEmail(),
                profile != null ? profile.getCompany().getName() : "Unassigned",
                jobRepository.countByRecruiterId(saved.getId()),
                saved.getStatus().name(),
                saved.getCreatedAt()
        );
    }

    @Transactional
    public CompanyDto updateCompanyStatus(Long companyId, AccountStatus status) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found with id: " + companyId));
        company.setStatus(status);
        return companyService.toDto(companyRepository.save(company));
    }

    @Transactional
    public JobDto updateJobStatus(Long jobId, JobStatus status) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
        job.setStatus(status);
        return jobService.toDto(jobRepository.save(job), null);
    }
}
