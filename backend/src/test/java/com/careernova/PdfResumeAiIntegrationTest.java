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
import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PdfResumeAiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void pdfUploadExtractionAndAiFeatures_workEndToEndWithHonestRuleBasedFallback() throws Exception {
        String recruiterToken = registerAndGetToken("""
                {
                  "role": "RECRUITER",
                  "fullName": "Hiring Manager",
                  "email": "ai.recruiter@careernova.test",
                  "password": "StrongPass123!",
                  "companyName": "CloudNova AI",
                  "designation": "Engineering Manager"
                }
                """);

        mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Senior Java & Cloud Engineer",
                                  "category": "java-developer",
                                  "location": "Bengaluru, IN",
                                  "workMode": "Hybrid",
                                  "employmentType": "Full-Time",
                                  "experience": "3-6 yrs",
                                  "salary": "20L - 28L",
                                  "skills": ["Java 21", "Spring Boot", "MySQL 8", "Kubernetes"],
                                  "description": "Design resilient Java microservices on Kubernetes.",
                                  "requirements": ["B.Tech in Computer Science", "3+ years Java"]
                                }
                                """))
                .andExpect(status().isCreated());

        String candidateToken = registerAndGetToken("""
                {
                  "role": "CANDIDATE",
                  "fullName": "Riya Verma",
                  "email": "riya.pdf@careernova.test",
                  "password": "StrongPass123!",
                  "location": "Bengaluru, IN",
                  "primarySkills": "Java 21, Spring Boot"
                }
                """);

        // 1. Reject non-PDF file extension & fake PDF signature
        MockMultipartFile nonPdf = new MockMultipartFile(
                "file",
                "resume.txt",
                MediaType.TEXT_PLAIN_VALUE,
                "Plain text resume".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/candidate/resume")
                        .file(nonPdf)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isBadRequest());

        MockMultipartFile spoofedPdf = new MockMultipartFile(
                "file",
                "fake.pdf",
                MediaType.APPLICATION_PDF_VALUE,
                "NOT A REAL PDF HEADER".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/candidate/resume")
                        .file(spoofedPdf)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isBadRequest());

        // 2. Upload genuine multi-line PDF generated with Apache PDFBox
        byte[] pdfBytes = createResumePdf(List.of(
                "Riya Verma - Senior Software Engineer",
                "Email: riya.pdf@careernova.test",
                "Summary: Backend developer with 4 years experience building scalable REST APIs.",
                "Skills: Java 21, Spring Boot, Spring Security, MySQL 8, React.js, Git",
                "Experience: Software Engineer - Reduced API latency by 40% across 8 services.",
                "Education: B.Tech in Computer Science, 2021"
        ));
        MockMultipartFile validPdf = new MockMultipartFile(
                "file",
                "Riya_Verma_Resume.pdf",
                MediaType.APPLICATION_PDF_VALUE,
                pdfBytes
        );

        mockMvc.perform(multipart("/api/candidate/resume")
                        .file(validPdf)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.fileName").value("Riya_Verma_Resume.pdf"))
                .andExpect(jsonPath("$.data.detectedSkills", hasItem("Spring Boot")))
                .andExpect(jsonPath("$.data.detectedSkills", hasItem("MySQL 8")));

        // 3. Verify AI Resume Analysis stores & returns PDFBox extractions + honest RULE_BASED label
        mockMvc.perform(get("/api/candidate/ai/resume-analysis")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.analysisMode").value("RULE_BASED"))
                .andExpect(jsonPath("$.data.analysisLabel", containsString("Rule-Based")))
                .andExpect(jsonPath("$.data.identifiedEducation", hasItem(containsString("B.Tech"))))
                .andExpect(jsonPath("$.data.identifiedExperience", hasItem(containsString("Software Engineer"))))
                .andExpect(jsonPath("$.data.missingSkills", hasItem("Kubernetes")))
                .andExpect(jsonPath("$.data.jobCompatibilityScore", greaterThanOrEqualTo(50)))
                .andExpect(jsonPath("$.data.recommendedJobs.length()", greaterThanOrEqualTo(1)));

        // 4. Verify Resume Improvements endpoint
        mockMvc.perform(get("/api/candidate/ai/resume-improvements")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.analysisMode").value("RULE_BASED"))
                .andExpect(jsonPath("$.data.missingSkills", hasItem("Kubernetes")))
                .andExpect(jsonPath("$.data.formattingSuggestions.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.relevantJobs.length()", greaterThanOrEqualTo(1)));

        // 5. Verify Skill Gap Analysis & AI Recommendations
        mockMvc.perform(get("/api/candidate/ai/skill-gap")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].matchedSkills", hasItem("Java 21")))
                .andExpect(jsonPath("$.data[0].missingSkills[0].skill").value("Kubernetes"));

        mockMvc.perform(get("/api/candidate/ai/recommendations")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].title", hasItem("Senior Java & Cloud Engineer")));
    }

    private String registerAndGetToken(String payload) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("token").asText();
    }

    private byte[] createResumePdf(List<String> lines) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 11);
                stream.setLeading(16f);
                stream.newLineAtOffset(40, 740);
                for (String line : lines) {
                    stream.showText(line);
                    stream.newLine();
                }
                stream.endText();
            }
            doc.save(out);
            return out.toByteArray();
        }
    }
}
