package com.careernova.service;

import com.careernova.dto.job.JobDto;
import com.careernova.dto.job.JobRequest;
import com.careernova.entity.AccountStatus;
import com.careernova.entity.Company;
import com.careernova.entity.Job;
import com.careernova.entity.JobCategory;
import com.careernova.entity.JobStatus;
import com.careernova.entity.RecruiterProfile;
import com.careernova.entity.User;
import com.careernova.entity.UserRole;
import com.careernova.exception.BadRequestException;
import com.careernova.exception.ForbiddenException;
import com.careernova.repository.ApplicationEventRepository;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.JobCategoryRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.RecruiterProfileRepository;
import com.careernova.repository.SavedJobRepository;
import com.careernova.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock
    private JobRepository jobRepository;
    @Mock
    private JobCategoryRepository jobCategoryRepository;
    @Mock
    private RecruiterProfileRepository recruiterProfileRepository;
    @Mock
    private CandidateProfileRepository candidateProfileRepository;
    @Mock
    private JobApplicationRepository jobApplicationRepository;
    @Mock
    private ApplicationEventRepository applicationEventRepository;
    @Mock
    private SavedJobRepository savedJobRepository;

    @InjectMocks
    private JobService jobService;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createJob_resolvesCategoryAndSavesJob() {
        authenticateRecruiter(10L, "recruiter@careernova.test");
        Company company = Company.builder().id(5L).name("Nova Systems").status(AccountStatus.VERIFIED).build();
        User recruiterUser = User.builder().id(10L).email("recruiter@careernova.test").role(UserRole.RECRUITER).status(AccountStatus.ACTIVE).build();
        RecruiterProfile profile = RecruiterProfile.builder().id(1L).user(recruiterUser).company(company).designation("Lead").build();
        JobCategory category = JobCategory.builder().id(2L).name("Java Developer").slug("java-developer").build();

        when(recruiterProfileRepository.findByUserId(10L)).thenReturn(Optional.of(profile));
        when(jobCategoryRepository.findBySlugIgnoreCaseOrNameIgnoreCase("java-developer", "java-developer"))
                .thenReturn(Optional.of(category));
        when(jobRepository.save(any(Job.class))).thenAnswer(inv -> {
            Job saved = inv.getArgument(0);
            saved.setId(99L);
            return saved;
        });
        when(jobApplicationRepository.countByJobId(99L)).thenReturn(0L);

        JobRequest req = new JobRequest(
                "Java Backend Developer",
                "java-developer",
                "Bengaluru",
                "Hybrid",
                "Full-Time",
                "3-5 yrs",
                "18L - 26L",
                List.of("Java 21", "Spring Boot"),
                "Build Spring Boot APIs.",
                List.of("Design REST APIs"),
                List.of("Java 21"),
                LocalDate.now().plusDays(15),
                "ACTIVE"
        );

        JobDto created = jobService.createJob(req);
        assertEquals(99L, created.id());
        assertEquals("java-developer", created.category());
        assertEquals("Nova Systems", created.company());
        assertEquals("ACTIVE", created.status());
    }

    @Test
    void createJob_throwsBadRequestOnInvalidStatus() {
        authenticateRecruiter(10L, "recruiter@careernova.test");
        Company company = Company.builder().id(5L).name("Nova Systems").status(AccountStatus.VERIFIED).build();
        User recruiterUser = User.builder().id(10L).email("recruiter@careernova.test").role(UserRole.RECRUITER).status(AccountStatus.ACTIVE).build();
        RecruiterProfile profile = RecruiterProfile.builder().id(1L).user(recruiterUser).company(company).designation("Lead").build();

        when(recruiterProfileRepository.findByUserId(10L)).thenReturn(Optional.of(profile));

        JobRequest req = new JobRequest(
                "Java Backend Developer",
                "java-developer",
                "Bengaluru",
                "Hybrid",
                "Full-Time",
                "3-5 yrs",
                "18L - 26L",
                List.of("Java 21"),
                "Build Spring Boot APIs.",
                List.of(),
                List.of(),
                LocalDate.now().plusDays(15),
                "BOGUS_STATUS"
        );

        assertThrows(BadRequestException.class, () -> jobService.createJob(req));
    }

    @Test
    void updateJob_throwsForbiddenWhenOwnedByDifferentRecruiter() {
        authenticateRecruiter(10L, "recruiter@careernova.test");
        User owner = User.builder().id(77L).email("other@careernova.test").role(UserRole.RECRUITER).status(AccountStatus.ACTIVE).build();
        Job existing = Job.builder().id(50L).recruiter(owner).status(JobStatus.ACTIVE).build();
        when(jobRepository.findById(50L)).thenReturn(Optional.of(existing));

        JobRequest req = new JobRequest(
                "Updated Title", "java-developer", "Remote", "Remote",
                "Full-Time", "2+ yrs", "15L", List.of("Java"),
                "Desc", List.of(), List.of(), LocalDate.now().plusDays(10), "ACTIVE"
        );

        assertThrows(ForbiddenException.class, () -> jobService.updateJob(50L, req));
    }

    @Test
    void deleteJob_cleansChildRecordsAndDeletesOwnedJob() {
        authenticateRecruiter(10L, "recruiter@careernova.test");
        User owner = User.builder().id(10L).email("recruiter@careernova.test").role(UserRole.RECRUITER).status(AccountStatus.ACTIVE).build();
        Job existing = Job.builder().id(55L).recruiter(owner).status(JobStatus.ACTIVE).build();
        when(jobRepository.findById(55L)).thenReturn(Optional.of(existing));

        jobService.deleteJob(55L);

        verify(applicationEventRepository).deleteByApplicationJobId(55L);
        verify(jobApplicationRepository).deleteByJobId(55L);
        verify(savedJobRepository).deleteByJobId(55L);
        verify(jobRepository).delete(existing);
    }

    private void authenticateRecruiter(Long id, String email) {
        User user = User.builder()
                .id(id)
                .fullName("Test Recruiter")
                .email(email)
                .passwordHash("hash")
                .role(UserRole.RECRUITER)
                .status(AccountStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }
}
