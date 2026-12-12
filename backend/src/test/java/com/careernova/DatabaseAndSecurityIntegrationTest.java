package com.careernova;

import com.careernova.entity.AccountStatus;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.Company;
import com.careernova.entity.Job;
import com.careernova.entity.JobStatus;
import com.careernova.entity.User;
import com.careernova.entity.UserRole;
import com.careernova.repository.CompanyRepository;
import com.careernova.repository.JobApplicationRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.SavedJobRepository;
import com.careernova.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DatabaseAndSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private JobApplicationRepository jobApplicationRepository;

    @Autowired
    private SavedJobRepository savedJobRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void securityInputAndFileValidation_enforcesAuthRolesAndNoSecretExposure() throws Exception {
        // 1. Unauthorized API access -> 401
        mockMvc.perform(get("/api/candidate/profile")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/recruiter/jobs")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/companies")).andExpect(status().isUnauthorized());

        // 2. Register candidate, recruiter, and ensure admin user
        String candRes = register("""
                {
                  "role": "CANDIDATE",
                  "fullName": "Sec Candidate",
                  "email": "sec.cand@careernova.test",
                  "password": "StrongPass123!",
                  "location": "Pune, IN",
                  "primarySkills": "Java, Spring Boot"
                }
                """);
        String candToken = objectMapper.readTree(candRes).path("data").path("token").asText();

        String recRes = register("""
                {
                  "role": "RECRUITER",
                  "fullName": "Sec Recruiter",
                  "email": "sec.rec@careernova.test",
                  "password": "StrongPass123!",
                  "companyName": "SecCorp AI",
                  "designation": "VP Talent"
                }
                """);
        String recToken = objectMapper.readTree(recRes).path("data").path("token").asText();

        String adminEmail = "sec.admin@careernova.test";
        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            userRepository.save(User.builder()
                    .fullName("Sec Admin")
                    .email(adminEmail)
                    .passwordHash(passwordEncoder.encode("AdminPass123!"))
                    .role(UserRole.ADMIN)
                    .status(AccountStatus.ACTIVE)
                    .build());
        }
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"sec.admin@careernova.test\",\"password\":\"AdminPass123!\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString()).path("data").path("token").asText();

        // 3. No password or secret exposure in API payloads
        assertFalse(candRes.contains("StrongPass123!"));
        assertFalse(candRes.contains("passwordHash"));
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + candToken))
                .andExpect(status().isOk())
                .andExpect(content().string(not(containsString("passwordHash"))))
                .andExpect(content().string(not(containsString("StrongPass123!"))));

        // 4. Role restriction matrix -> 403 Forbidden
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + candToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/recruiter/dashboard").header("Authorization", "Bearer " + candToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/candidate/dashboard").header("Authorization", "Bearer " + recToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/statistics").header("Authorization", "Bearer " + recToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/candidate/dashboard").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/recruiter/dashboard").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());

        // 5. Input validation & error handling -> 400 Bad Request
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"CANDIDATE\",\"fullName\":\"\",\"email\":\"bad-email\",\"password\":\"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors").exists());

        mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"category\":\"java-developer\",\"location\":\"Remote\",\"workMode\":\"Remote\",\"experience\":\"1+ yr\",\"salary\":\"10L\",\"skills\":[\"Java\"],\"description\":\"Desc\",\"status\":\"INVALID_STATUS\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{bad-json"))
                .andExpect(status().isBadRequest());

        // 6. File upload validation -> 400 Bad Request
        MockMultipartFile spoofed = new MockMultipartFile(
                "file", "resume.pdf", "application/pdf", "not a pdf".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/candidate/resume")
                        .file(spoofed)
                        .header("Authorization", "Bearer " + candToken))
                .andExpect(status().isBadRequest());

        MockMultipartFile textFile = new MockMultipartFile(
                "file", "notes.txt", "text/plain", "text".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/candidate/resume")
                        .file(textFile)
                        .header("Authorization", "Bearer " + candToken))
                .andExpect(status().isBadRequest());

        // Missing file part -> 400 Bad Request (handled cleanly, never 500)
        mockMvc.perform(multipart("/api/candidate/resume")
                        .header("Authorization", "Bearer " + candToken))
                .andExpect(status().isBadRequest());
    }

    @Test
    void databaseCrudRelationshipsAndForeignKeyConstraints_workCleanlyIncludingCascadeDelete() throws Exception {
        String recRes = register("""
                {
                  "role": "RECRUITER",
                  "fullName": "DB Recruiter",
                  "email": "db.rec@careernova.test",
                  "password": "StrongPass123!",
                  "companyName": "DBTech Global",
                  "designation": "Hiring Lead"
                }
                """);
        String recToken = objectMapper.readTree(recRes).path("data").path("token").asText();

        String candRes = register("""
                {
                  "role": "CANDIDATE",
                  "fullName": "DB Candidate",
                  "email": "db.cand@careernova.test",
                  "password": "StrongPass123!",
                  "location": "Chennai, IN",
                  "primarySkills": "Java 21, MySQL 8"
                }
                """);
        String candToken = objectMapper.readTree(candRes).path("data").path("token").asText();

        // Insert Job
        String deadline = LocalDate.now().plusDays(14).toString();
        String createPayload = """
                {
                  "title": "Database Architect",
                  "category": "database-administrator",
                  "location": "Chennai, IN",
                  "workMode": "Hybrid",
                  "employmentType": "Full-Time",
                  "experience": "4-6 yrs",
                  "salary": "20L - 28L",
                  "skills": ["MySQL 8", "Java 21"],
                  "description": "Manage relational schemas and indexes.",
                  "requirements": ["MySQL 8"],
                  "applicationDeadline": "%s"
                }
                """.formatted(deadline);
        MvcResult createRes = mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createPayload))
                .andExpect(status().isCreated())
                .andReturn();
        long jobId = objectMapper.readTree(createRes.getResponse().getContentAsString()).path("data").path("id").asLong();

        // Update Job
        mockMvc.perform(put("/api/recruiter/jobs/" + jobId)
                        .header("Authorization", "Bearer " + recToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createPayload.replace("Database Architect", "Lead Database Architect")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Lead Database Architect"));

        // Save Job + Apply (creates SavedJob, JobApplication, ApplicationEvent foreign-key rows)
        mockMvc.perform(post("/api/candidate/saved-jobs/" + jobId)
                        .header("Authorization", "Bearer " + candToken))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/candidate/jobs/" + jobId + "/apply")
                        .header("Authorization", "Bearer " + candToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverNote\":\"MySQL expert.\"}"))
                .andExpect(status().isCreated());

        assertEquals(1L, jobApplicationRepository.countByJobId(jobId));
        assertTrue(jobRepository.findById(jobId).isPresent());

        // Delete Job cleanly cleans child SavedJob + JobApplication + ApplicationEvent without FK error
        mockMvc.perform(delete("/api/recruiter/jobs/" + jobId)
                        .header("Authorization", "Bearer " + recToken))
                .andExpect(status().isOk());

        assertFalse(jobRepository.findById(jobId).isPresent());
        assertEquals(0L, jobApplicationRepository.countByJobId(jobId));

        // Unique constraint on companies.name -> DataIntegrityViolationException
        assertThrows(DataIntegrityViolationException.class, () -> companyRepository.saveAndFlush(
                Company.builder()
                        .name("DBTech Global")
                        .industry("Software")
                        .location("Chennai")
                        .description("Duplicate company name check")
                        .status(AccountStatus.PENDING)
                        .build()
        ));

        // Foreign key constraint on jobs.company_id -> DataIntegrityViolationException when missing required FK
        User recUser = userRepository.findByEmailIgnoreCase("db.rec@careernova.test").orElseThrow();
        assertThrows(DataIntegrityViolationException.class, () -> jobRepository.saveAndFlush(
                Job.builder()
                        .company(Company.builder().id(999999L).build())
                        .recruiter(recUser)
                        .category("database-administrator")
                        .title("Orphan Job")
                        .location("Remote")
                        .workMode("Remote")
                        .employmentType("Full-Time")
                        .experienceRange("1-2 yrs")
                        .minExperienceYears(1)
                        .salaryRange("10L")
                        .requiredSkills("SQL")
                        .description("Should fail FK check")
                        .status(JobStatus.ACTIVE)
                        .build()
        ));
    }

    private String register(String body) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn();
        return result.getResponse().getContentAsString();
    }
}
