package com.careernova;

import com.careernova.entity.AccountStatus;
import com.careernova.entity.User;
import com.careernova.entity.UserRole;
import com.careernova.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DashboardIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void candidateRecruiterAndAdminDashboards_returnLiveDatabaseMetricsAndEnforceRbac() throws Exception {
        // 1. Unauthenticated requests must be rejected with 401
        mockMvc.perform(get("/api/candidate/dashboard")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/recruiter/dashboard")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());

        // 2. Register a dedicated Recruiter & Candidate + ensure ADMIN account for real JWT login
        String recruiterToken = registerUser("""
                {
                  "role": "RECRUITER",
                  "fullName": "Dashboard Recruiter",
                  "email": "dash.recruiter@careernova.test",
                  "password": "StrongPass123!",
                  "companyName": "NovaPulse Cloud",
                  "designation": "Engineering Manager"
                }
                """);

        String candidateToken = registerUser("""
                {
                  "role": "CANDIDATE",
                  "fullName": "Dashboard Candidate",
                  "email": "dash.candidate@careernova.test",
                  "password": "StrongPass123!",
                  "location": "Hyderabad, IN",
                  "primarySkills": "Java 21, Spring Boot, React, MySQL 8"
                }
                """);

        String adminEmail = "dash.admin@careernova.test";
        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            userRepository.save(User.builder()
                    .fullName("Dashboard Platform Admin")
                    .email(adminEmail)
                    .passwordHash(passwordEncoder.encode("AdminSecurePass123!"))
                    .role(UserRole.ADMIN)
                    .status(AccountStatus.ACTIVE)
                    .build());
        }

        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"dash.admin@careernova.test\",\"password\":\"AdminSecurePass123!\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = extractData(adminLogin).path("token").asText();

        // 3. Enforce role-based access control on dashboard endpoints
        mockMvc.perform(get("/api/recruiter/dashboard")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/candidate/dashboard")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isForbidden());

        // 4. Create live job, save job, apply to job, and shortlist applicant
        String deadline = LocalDate.now().plusDays(21).toString();
        String createJobJson = """
                {
                  "title": "Senior Java Dashboard Engineer",
                  "category": "java-developer",
                  "location": "Hyderabad, IN",
                  "workMode": "Hybrid",
                  "employmentType": "Full-Time",
                  "experience": "4-6 yrs",
                  "salary": "22L - 30L",
                  "skills": ["Java 21", "Spring Boot", "MySQL 8"],
                  "description": "Build scalable REST APIs and analytics dashboards.",
                  "requirements": ["Java 21 expertise"],
                  "applicationDeadline": "%s"
                }
                """.formatted(deadline);

        MvcResult jobRes = mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJobJson))
                .andExpect(status().isCreated())
                .andReturn();
        long jobId = extractData(jobRes).path("id").asLong();

        mockMvc.perform(post("/api/candidate/saved-jobs/" + jobId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isCreated());

        MvcResult appRes = mockMvc.perform(post("/api/candidate/jobs/" + jobId + "/apply")
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverNote\":\"Ready to contribute to CareerNova AI backend.\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        long appId = extractData(appRes).path("id").asLong();

        mockMvc.perform(patch("/api/recruiter/applications/" + appId + "/status")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SHORTLISTED\",\"note\":\"Strong Java & Spring Boot skills.\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SHORTLISTED"));

        // 5. Verify Candidate Dashboard real database metrics
        mockMvc.perform(get("/api/candidate/dashboard")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalApplications").value(1))
                .andExpect(jsonPath("$.data.savedJobs").value(1))
                .andExpect(jsonPath("$.data.shortlistedApplications").value(1))
                .andExpect(jsonPath("$.data.profileCompletion").value(greaterThan(0)))
                .andExpect(jsonPath("$.data.applicationStatusBreakdown.SHORTLISTED").value(1))
                .andExpect(jsonPath("$.data.recentApplications[0].jobTitle").value("Senior Java Dashboard Engineer"))
                .andExpect(jsonPath("$.data.recommendedJobs[*].id", hasItem((int) jobId)));

        // 6. Verify Recruiter Dashboard real database metrics
        mockMvc.perform(get("/api/recruiter/dashboard")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalPostedJobs").value(1))
                .andExpect(jsonPath("$.data.activeJobs").value(1))
                .andExpect(jsonPath("$.data.totalApplicants").value(1))
                .andExpect(jsonPath("$.data.shortlistedCandidates").value(1))
                .andExpect(jsonPath("$.data.applicationStatusBreakdown.SHORTLISTED").value(1))
                .andExpect(jsonPath("$.data.postedJobs[0].title").value("Senior Java Dashboard Engineer"))
                .andExpect(jsonPath("$.data.recentApplications[0].name").value("Dashboard Candidate"));

        // 7. Verify Admin Dashboard real database metrics
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalCandidates").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.totalRecruiters").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.totalJobs").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.activeJobs").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.totalApplications").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.companyStatistics.VERIFIED").value(notNullValue()))
                .andExpect(jsonPath("$.data.companyStatistics.PENDING").value(notNullValue()))
                .andExpect(jsonPath("$.data.companyStatistics.SUSPENDED").value(notNullValue()))
                .andExpect(jsonPath("$.data.applicationStatusBreakdown.SHORTLISTED").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.platformActivity.length()").value(greaterThan(0)))
                .andExpect(jsonPath("$.data.recentCompanies.length()").value(greaterThan(0)));
    }

    private String registerUser(String payload) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andReturn();
        return extractData(result).path("token").asText();
    }

    private JsonNode extractData(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString()).path("data");
    }
}
