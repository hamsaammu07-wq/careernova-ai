package com.careernova;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ChatbotIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void chatbotEndpoint_supportsPublicAndCandidateQueriesAndValidatesInput() throws Exception {
        // 1. Blank message validation -> 400 Bad Request
        mockMvc.perform(post("/api/ai/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"   \",\"history\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.message").exists());

        // 2. Public visitor query -> 200 OK with clear RULE_BASED label when AI_API_KEY unset
        mockMvc.perform(post("/api/ai/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"How does resume ATS analysis work?\",\"history\":[]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.analysisMode").value("RULE_BASED"))
                .andExpect(jsonPath("$.data.reply", containsString("Apache PDFBox")))
                .andExpect(jsonPath("$.data.suggestedPrompts").isArray());

        // 3. Authenticated Candidate personalized query -> 200 OK using real DB profile skills
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "role": "CANDIDATE",
                                  "fullName": "Chat Candidate",
                                  "email": "chat.cand@careernova.test",
                                  "password": "StrongPass123!",
                                  "location": "Remote",
                                  "primarySkills": "Java 21, Spring Boot, React"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String candToken = objectMapper.readTree(regRes.getResponse().getContentAsString())
                .path("data").path("token").asText();

        mockMvc.perform(post("/api/ai/chat")
                        .header("Authorization", "Bearer " + candToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"What skills do I have and how can I improve?\",\"history\":[]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.reply", containsString("Java 21")));
    }
}
