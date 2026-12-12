package com.careernova.service;

import com.careernova.dto.ai.ChatRequest;
import com.careernova.dto.ai.ChatResponse;
import com.careernova.entity.AccountStatus;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.Company;
import com.careernova.entity.Job;
import com.careernova.entity.JobStatus;
import com.careernova.entity.User;
import com.careernova.entity.UserRole;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.ResumeAnalysisRepository;
import com.careernova.repository.UserRepository;
import com.careernova.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatbotServiceTest {

    @Mock
    private ExternalAiService externalAiService;
    @Mock
    private JobRepository jobRepository;
    @Mock
    private CandidateProfileRepository candidateProfileRepository;
    @Mock
    private ResumeAnalysisRepository resumeAnalysisRepository;
    @Mock
    private JobApplicationRepository jobApplicationRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ChatbotService chatbotService;

    @AfterEach
    void clearAuth() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void reply_usesExternalAiWhenConfiguredAndAvailable() {
        when(jobRepository.findByStatus(JobStatus.ACTIVE)).thenReturn(List.of());
        when(externalAiService.getModelName()).thenReturn("gemini-2.0-flash");
        when(externalAiService.generateCareerChatReply(anyString(), any(), anyString()))
                .thenReturn(Optional.of("Focus on Java 21, Spring Boot, and REST API testing."));

        ChatResponse response = chatbotService.reply(new ChatRequest("How can I prepare?", List.of()));

        assertEquals("EXTERNAL_AI", response.analysisMode());
        assertTrue(response.analysisLabel().contains("gemini-2.0-flash"));
        assertTrue(response.reply().contains("Java 21"));
    }

    @Test
    void reply_fallsBackToHonestRuleBasedResponseWithCandidateSkills() {
        User cand = User.builder()
                .id(7L)
                .fullName("Ananya")
                .email("ananya@careernova.test")
                .passwordHash("hash")
                .role(UserRole.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(cand);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));

        Company comp = Company.builder().id(1L).name("NovaTech").build();
        Job activeJob = Job.builder().id(10L).title("Java Developer").company(comp).location("Bengaluru").build();
        CandidateProfile profile = CandidateProfile.builder().id(1L).user(cand).skills("Java 21, Spring Boot").experienceYears(3).build();

        when(jobRepository.findByStatus(JobStatus.ACTIVE)).thenReturn(List.of(activeJob));
        when(candidateProfileRepository.findByUserId(7L)).thenReturn(Optional.of(profile));
        when(resumeAnalysisRepository.findFirstByCandidateIdOrderByCreatedAtDesc(7L)).thenReturn(Optional.empty());
        when(externalAiService.generateCareerChatReply(anyString(), any(), anyString())).thenReturn(Optional.empty());

        ChatResponse response = chatbotService.reply(new ChatRequest("What active jobs are open?", List.of()));

        assertEquals("RULE_BASED", response.analysisMode());
        assertTrue(response.reply().contains("Java Developer"));
        assertTrue(response.reply().contains("NovaTech"));
    }
}
