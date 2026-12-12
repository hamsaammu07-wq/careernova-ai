package com.careernova;

import com.careernova.entity.User;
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
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.admin.bootstrap.email=admin.bootstrap@careernova.test",
        "app.admin.bootstrap.password=AdminSecurePass123!",
        "app.admin.bootstrap.full-name=Initial Platform Admin"
})
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void unifiedRegisterAndLogin_hashesPasswordAndEnforcesRolesAndLogout() throws Exception {
        // 1. Candidate registration via POST /api/auth/register
        String candRegister = """
                {
                  "role": "CANDIDATE",
                  "fullName": "Neha Candidate",
                  "email": "neha.auth@careernova.test",
                  "password": "StrongPassword123!",
                  "location": "Bengaluru, IN",
                  "primarySkills": "Java 21, Spring Boot, React"
                }
                """;
        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(candRegister))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.user.role").value("CANDIDATE"))
                .andExpect(content().string(not(containsString("StrongPassword123!"))))
                .andExpect(content().string(not(containsString("passwordHash"))))
                .andReturn();

        // Verify BCrypt hashing in DB (never plain-text)
        User storedUser = userRepository.findByEmailIgnoreCase("neha.auth@careernova.test").orElseThrow();
        assertNotEquals("StrongPassword123!", storedUser.getPasswordHash());
        assertTrue(passwordEncoder.matches("StrongPassword123!", storedUser.getPasswordHash()));

        // 2. Duplicate email prevention -> 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(candRegister))
                .andExpect(status().isConflict());

        // 3. Recruiter registration via POST /api/auth/register
        String recRegister = """
                {
                  "role": "RECRUITER",
                  "fullName": "Arjun Recruiter",
                  "email": "arjun.auth@careernova.test",
                  "password": "StrongPassword123!",
                  "companyName": "NovaTech Test",
                  "designation": "Engineering Recruiter"
                }
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(recRegister))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.user.role").value("RECRUITER"));

        // 4. Admin self-registration blocked -> 403 Forbidden
        String adminSelfRegister = """
                {
                  "role": "ADMIN",
                  "fullName": "Fake Admin",
                  "email": "fake.admin@careernova.test",
                  "password": "StrongPassword123!"
                }
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminSelfRegister))
                .andExpect(status().isForbidden());

        // 5. Login via POST /api/auth/login + wrong password check
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"neha.auth@careernova.test\",\"password\":\"WrongPassword\"}"))
                .andExpect(status().isUnauthorized());

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"neha.auth@careernova.test\",\"password\":\"StrongPassword123!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.user.email").value("neha.auth@careernova.test"))
                .andReturn();

        String candidateToken = extractToken(loginResult);

        // 6. Role-based authorization: Candidate allowed on /api/candidate/profile, forbidden on /api/admin/statistics
        mockMvc.perform(get("/api/candidate/profile")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/statistics")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());

        // 7. Logout revokes JWT so subsequent request returns 401
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isUnauthorized());

        // 8. Verify AdminBootstrapInitializer created initial ADMIN from env/properties
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin.bootstrap@careernova.test\",\"password\":\"AdminSecurePass123!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.role").value("ADMIN"))
                .andReturn();

        String adminToken = extractToken(adminLogin);
        mockMvc.perform(get("/api/admin/statistics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    private String extractToken(MvcResult result) throws Exception {
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("token").asText();
    }
}
