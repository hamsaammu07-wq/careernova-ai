package com.careernova;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JobManagementIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullJobManagementLifecycle_enforcesOwnershipDuplicateGuardAndFilters() throws Exception {
        String recruiterAToken = registerUser("""
                {
                  "role": "RECRUITER",
                  "fullName": "Recruiter Alpha",
                  "email": "alpha.rec@careernova.test",
                  "password": "StrongPass123!",
                  "companyName": "Alpha Systems",
                  "designation": "Technical Recruiter"
                }
                """);

        String recruiterBToken = registerUser("""
                {
                  "role": "RECRUITER",
                  "fullName": "Recruiter Beta",
                  "email": "beta.rec@careernova.test",
                  "password": "StrongPass123!",
                  "companyName": "Beta Labs",
                  "designation": "Hiring Lead"
                }
                """);

        String candidateToken = registerUser("""
                {
                  "role": "CANDIDATE",
                  "fullName": "Candidate One",
                  "email": "cand.one@careernova.test",
                  "password": "StrongPass123!",
                  "location": "Bengaluru, IN",
                  "primarySkills": "Java 21, Spring Boot, MySQL 8"
                }
                """);

        String deadline = LocalDate.now().plusDays(30).toString();
        String createJobJson = """
                {
                  "title": "Principal Java Platform Engineer",
                  "category": "java-developer",
                  "location": "Bengaluru, IN",
                  "workMode": "Hybrid",
                  "employmentType": "Full-Time",
                  "experience": "5-8 yrs",
                  "salary": "24L - 34L",
                  "skills": ["Java 21", "Spring Boot", "MySQL 8"],
                  "description": "Lead backend platform architecture and Spring Boot APIs.",
                  "requirements": ["5+ years Java"],
                  "applicationDeadline": "%s"
                }
                """.formatted(deadline);

        // 1. Candidate CANNOT create jobs -> 403 Forbidden
        mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJobJson))
                .andExpect(status().isForbidden());

        // 2. Invalid job input -> 400 Bad Request
        mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"category\":\"\",\"location\":\"\",\"workMode\":\"\",\"experience\":\"\",\"salary\":\"\",\"skills\":[],\"description\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.title").exists());

        // 3. Recruiter A creates job -> 201 Created with deadline & company
        MvcResult createdRes = mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJobJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("Principal Java Platform Engineer"))
                .andExpect(jsonPath("$.data.company").value("Alpha Systems"))
                .andExpect(jsonPath("$.data.employmentType").value("Full-Time"))
                .andExpect(jsonPath("$.data.applicationDeadline").value(deadline))
                .andReturn();

        long jobId = objectMapper.readTree(createdRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // 4. Recruiter B CANNOT edit or delete Recruiter A's job -> 403 Forbidden
        mockMvc.perform(put("/api/recruiter/jobs/" + jobId)
                        .header("Authorization", "Bearer " + recruiterBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJobJson))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/recruiter/jobs/" + jobId)
                        .header("Authorization", "Bearer " + recruiterBToken))
                .andExpect(status().isForbidden());

        // 5. Recruiter A edits job & views posted jobs
        String updatedJobJson = createJobJson.replace("Principal Java Platform Engineer", "Staff Java Platform Engineer");
        mockMvc.perform(put("/api/recruiter/jobs/" + jobId)
                        .header("Authorization", "Bearer " + recruiterAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatedJobJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Staff Java Platform Engineer"));

        mockMvc.perform(get("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].title").value("Staff Java Platform Engineer"));

        // 6. Candidate browses, searches, filters, and views job details
        mockMvc.perform(get("/api/jobs")
                        .param("title", "Staff Java")
                        .param("location", "Bengaluru")
                        .param("category", "java-developer")
                        .param("workMode", "Hybrid")
                        .param("employmentType", "Full-Time"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[*].id", hasItem((int) jobId)));

        mockMvc.perform(get("/api/jobs/" + jobId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.applicationDeadline").value(deadline));

        // 7. Candidate saves and unsaves job
        mockMvc.perform(post("/api/candidate/saved-jobs/" + jobId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/candidate/saved-jobs")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[*].id", hasItem((int) jobId)));

        mockMvc.perform(delete("/api/candidate/saved-jobs/" + jobId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk());

        // 8. Candidate applies once (APPLIED) and duplicate application is blocked (409 Conflict)
        MvcResult applyRes = mockMvc.perform(post("/api/candidate/jobs/" + jobId + "/apply")
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverNote\":\"Strong Java 21 experience.\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("APPLIED"))
                .andReturn();

        long appId = objectMapper.readTree(applyRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(post("/api/candidate/jobs/" + jobId + "/apply")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isConflict());

        // 9. Recruiter A views applicants and transitions application through UNDER_REVIEW -> SHORTLISTED -> SELECTED
        mockMvc.perform(get("/api/recruiter/jobs/" + jobId + "/applicants")
                        .header("Authorization", "Bearer " + recruiterAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].applicationId").value(appId));

        for (String nextStatus : new String[]{"UNDER_REVIEW", "SHORTLISTED", "SELECTED"}) {
            mockMvc.perform(patch("/api/recruiter/applications/" + appId + "/status")
                            .header("Authorization", "Bearer " + recruiterAToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"status\":\"" + nextStatus + "\",\"note\":\"Stage updated.\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.status").value(nextStatus));
        }

        // 10. Candidate tracks application and sees SELECTED status + full timeline
        mockMvc.perform(get("/api/candidate/applications/" + appId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SELECTED"))
                .andExpect(jsonPath("$.data.timeline.length()").value(4));

        // 11. Recruiter A deletes a newly created temporary job -> 200 OK
        MvcResult tempJobRes = mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJobJson))
                .andExpect(status().isCreated())
                .andReturn();
        long tempJobId = objectMapper.readTree(tempJobRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(delete("/api/recruiter/jobs/" + tempJobId)
                        .header("Authorization", "Bearer " + recruiterAToken))
                .andExpect(status().isOk());
    }

    private String registerUser(String payload) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode root = objectMapper.readTree(res.getResponse().getContentAsString());
        return root.path("data").path("token").asText();
    }
}
