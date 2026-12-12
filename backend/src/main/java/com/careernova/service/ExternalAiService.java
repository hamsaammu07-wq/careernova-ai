package com.careernova.service;

import com.careernova.dto.ai.ChatHistoryItem;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Dedicated external AI service reading credentials solely from environment variables.
 * Returns Optional.empty() when AI_API_KEY is unset or the external service is unavailable,
 * allowing callers to fall back transparently to clearly labeled rule-based analysis.
 */
@Service
@Slf4j
public class ExternalAiService {

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String apiKey;
    private final String apiUrl;
    private final String model;

    public ExternalAiService(
            ObjectMapper objectMapper,
            @Value("${app.ai.api-key:}") String apiKey,
            @Value("${app.ai.api-url:https://generativelanguage.googleapis.com/v1beta/models}") String apiUrl,
            @Value("${app.ai.model:gemini-2.0-flash}") String model) {
        this.objectMapper = objectMapper;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.apiUrl = apiUrl == null ? "" : apiUrl.trim().replaceAll("/+$", "");
        this.model = model == null ? "gemini-2.0-flash" : model.trim();
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .build();
    }

    public boolean isConfigured() {
        return !apiKey.isBlank() && !apiUrl.isBlank();
    }

    public String getModelName() {
        return model;
    }

    public Optional<ExternalAiResult> analyzeResume(String resumeText, List<String> activeMarketSkills) {
        if (!isConfigured() || resumeText == null || resumeText.isBlank()) {
            return Optional.empty();
        }

        try {
            String trimmedText = resumeText.length() > 6000 ? resumeText.substring(0, 6000) : resumeText;
            String prompt = """
                    Analyze the following candidate resume text against these active market skills: %s.
                    Return STRICT JSON with keys:
                    {
                      "technicalSkills": ["..."],
                      "education": ["..."],
                      "experience": ["..."],
                      "strengths": ["..."],
                      "improvements": ["..."],
                      "formattingSuggestions": ["..."],
                      "missingSkills": ["..."],
                      "atsCompatibility": 0-100,
                      "keywordCoverage": 0-100,
                      "impactScore": 0-100
                    }
                    Resume text:
                    %s
                    """.formatted(String.join(", ", activeMarketSkills), trimmedText);

            String endpoint = "%s/%s:generateContent?key=%s".formatted(apiUrl, model, apiKey);
            Map<String, Object> body = Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                    "generationConfig", Map.of("responseMimeType", "application/json")
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .timeout(Duration.ofSeconds(15))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("External AI service returned HTTP {}; falling back to rule-based analysis.", response.statusCode());
                return Optional.empty();
            }

            JsonNode root = objectMapper.readTree(response.body());
            String rawJson = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
            if (rawJson.isBlank()) {
                return Optional.empty();
            }
            JsonNode parsed = objectMapper.readTree(rawJson);

            return Optional.of(new ExternalAiResult(
                    toStringList(parsed.path("technicalSkills")),
                    toStringList(parsed.path("education")),
                    toStringList(parsed.path("experience")),
                    toStringList(parsed.path("strengths")),
                    toStringList(parsed.path("improvements")),
                    toStringList(parsed.path("formattingSuggestions")),
                    toStringList(parsed.path("missingSkills")),
                    clampScore(parsed.path("atsCompatibility").asInt(75)),
                    clampScore(parsed.path("keywordCoverage").asInt(75)),
                    clampScore(parsed.path("impactScore").asInt(70))
            ));
        } catch (Exception ex) {
            log.warn("External AI service unavailable ({}); falling back to rule-based analysis.", ex.getMessage());
            return Optional.empty();
        }
    }

    public Optional<String> generateCareerChatReply(
            String userMessage,
            List<ChatHistoryItem> history,
            String platformContext) {
        if (!isConfigured() || userMessage == null || userMessage.isBlank()) {
            return Optional.empty();
        }

        try {
            StringBuilder promptBuilder = new StringBuilder();
            promptBuilder.append("You are the CareerNova AI Assistant helping users of the CareerNova AI job portal. ")
                    .append("Keep answers concise (2-5 sentences), actionable, and grounded in the context provided below. ")
                    .append("Never invent private data or fabricated job postings.\n\n")
                    .append("Context:\n")
                    .append(platformContext == null ? "Public CareerNova AI visitor." : platformContext)
                    .append("\n\n");

            if (history != null && !history.isEmpty()) {
                promptBuilder.append("Recent conversation:\n");
                for (ChatHistoryItem item : history) {
                    if (item != null && item.content() != null && !item.content().isBlank()) {
                        promptBuilder.append(item.role()).append(": ").append(item.content().trim()).append("\n");
                    }
                }
                promptBuilder.append("\n");
            }

            promptBuilder.append("User question: ").append(userMessage.trim());

            String endpoint = "%s/%s:generateContent?key=%s".formatted(apiUrl, model, apiKey);
            Map<String, Object> body = Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", promptBuilder.toString()))))
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .timeout(Duration.ofSeconds(15))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("External AI chat returned HTTP {}; falling back to rule-based assistant.", response.statusCode());
                return Optional.empty();
            }

            JsonNode root = objectMapper.readTree(response.body());
            String text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("").trim();
            return text.isBlank() ? Optional.empty() : Optional.of(text);
        } catch (Exception ex) {
            log.warn("External AI chat unavailable ({}); falling back to rule-based assistant.", ex.getMessage());
            return Optional.empty();
        }
    }

    private List<String> toStringList(JsonNode arrayNode) {
        List<String> list = new ArrayList<>();
        if (arrayNode != null && arrayNode.isArray()) {
            arrayNode.forEach(item -> {
                String value = item.asText("").trim();
                if (!value.isEmpty()) {
                    list.add(value);
                }
            });
        }
        return list;
    }

    private int clampScore(int val) {
        return Math.max(10, Math.min(99, val));
    }

    public record ExternalAiResult(
            List<String> technicalSkills,
            List<String> education,
            List<String> experience,
            List<String> strengths,
            List<String> improvements,
            List<String> formattingSuggestions,
            List<String> missingSkills,
            int atsCompatibility,
            int keywordCoverage,
            int impactScore
    ) {
    }
}
