package com.careernova;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CareerNovaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void healthEndpoint_returnsUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.application").value("careernova-ai-backend"));
    }

    @Test
    void protectedEndpoint_requiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/candidate/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void invalidRegistration_returnsFieldValidationErrors() throws Exception {
        String invalidPayload = """
                {
                  "fullName": "",
                  "email": "not-an-email",
                  "location": "",
                  "password": "short"
                }
                """;

        mockMvc.perform(post("/api/auth/candidate/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.email").exists())
                .andExpect(jsonPath("$.validationErrors.password").exists());
    }

    @Test
    void endToEndRecruitmentWorkflow_succeeds() throws Exception {
        // 1. Register recruiter
        String recruiterRegister = """
                {
                  "fullName": "Priya Menon",
                  "email": "priya@finpulse.test",
                  "companyName": "FinPulse Test Corp",
                  "designation": "Lead Recruiter",
                  "password": "Password123!"
                }
                """;
        MvcResult recResult = mockMvc.perform(post("/api/auth/recruiter/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(recruiterRegister))
                .andExpect(status().isCreated())
                .andReturn();
        String recruiterToken = extractToken(recResult);

        // 2. Recruiter posts a job
        String jobPayload = """
                {
                  "title": "Senior Java Spring Boot Developer",
                  "category": "java-developer",
                  "location": "Hyderabad, IN",
                  "workMode": "Hybrid",
                  "experience": "3-6 yrs",
                  "salary": "18L - 26L",
                  "skills": ["Java 21", "Spring Boot", "MySQL 8"],
                  "description": "Build Spring Boot microservices with Java 21 and MySQL 8.",
                  "requirements": ["3+ years Java"]
                }
                """;
        MvcResult jobResult = mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jobPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id", notNullValue()))
                .andReturn();
        long jobId = objectMapper.readTree(jobResult.getResponse().getContentAsString()).path("data").path("id").asLong();

        // 3. Register candidate
        String candidateRegister = """
                {
                  "fullName": "Aarav Sharma",
                  "email": "aarav@candidate.test",
                  "location": "Hyderabad, IN",
                  "primarySkills": "Java 21, Spring Boot, MySQL 8, React.js",
                  "password": "Password123!"
                }
                """;
        MvcResult candResult = mockMvc.perform(post("/api/auth/candidate/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(candidateRegister))
                .andExpect(status().isCreated())
                .andReturn();
        String candidateToken = extractToken(candResult);

        // 4. Candidate uploads real PDF resume and checks AI analysis + recommendations
        byte[] pdfBytes = createSamplePdf(
                "Summary Experience Skills Education: B.Tech Computer Science. Java 21 Spring Boot MySQL 8 Improved latency by 35%."
        );
        MockMultipartFile resumeFile = new MockMultipartFile(
                "file",
                "aarav_resume.pdf",
                MediaType.APPLICATION_PDF_VALUE,
                pdfBytes
        );
        mockMvc.perform(multipart("/api/candidate/resume")
                        .file(resumeFile)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.overallScore", greaterThanOrEqualTo(50)));

        mockMvc.perform(get("/api/candidate/ai/resume-analysis")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.atsCompatibility", greaterThanOrEqualTo(60)));

        mockMvc.perform(get("/api/candidate/ai/skill-gap")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].readiness").value(100));

        mockMvc.perform(get("/api/candidate/ai/recommendations")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(jobId));

        // 5. Candidate saves and applies to job
        mockMvc.perform(post("/api/candidate/saved-jobs/" + jobId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isCreated());

        MvcResult applyResult = mockMvc.perform(post("/api/candidate/jobs/" + jobId + "/apply")
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverNote\":\"Excited to contribute.\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("APPLIED"))
                .andReturn();
        long applicationId = objectMapper.readTree(applyResult.getResponse().getContentAsString()).path("data").path("id").asLong();

        // 6. Recruiter updates application status to SHORTLISTED and candidate receives notification
        mockMvc.perform(patch("/api/recruiter/applications/" + applicationId + "/status")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SHORTLISTED\",\"note\":\"Round 1 scheduled.\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SHORTLISTED"));

        mockMvc.perform(get("/api/candidate/notifications")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements", greaterThanOrEqualTo(2)));
    }

    private String extractToken(MvcResult result) throws Exception {
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("token").asText();
    }

    private byte[] createSamplePdf(String text) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 11);
                stream.newLineAtOffset(40, 720);
                stream.showText(text);
                stream.endText();
            }
            doc.save(out);
            return out.toByteArray();
        }
    }
}
