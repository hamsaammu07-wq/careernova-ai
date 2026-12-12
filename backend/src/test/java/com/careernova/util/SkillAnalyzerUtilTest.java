package com.careernova.util;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SkillAnalyzerUtilTest {

    @Test
    void extractSkillsFromText_detectsKnownTechnologies() {
        String resumeText = "Experienced engineer with Java 21, Spring Boot, Spring Security, MySQL 8, and React.js.";
        List<String> extracted = SkillAnalyzerUtil.extractSkillsFromText(resumeText);

        assertTrue(extracted.contains("Java 21"));
        assertTrue(extracted.contains("Spring Boot"));
        assertTrue(extracted.contains("MySQL 8"));
        assertTrue(extracted.contains("React.js"));
    }

    @Test
    void calculateMatchScore_awardsHighScoreWhenSkillsAndExperienceAlign() {
        int high = SkillAnalyzerUtil.calculateMatchScore(
                List.of("Java 21", "Spring Boot", "MySQL 8", "JWT"),
                List.of("Java 21", "Spring Boot", "MySQL 8"),
                5,
                3
        );
        int low = SkillAnalyzerUtil.calculateMatchScore(
                List.of("Figma"),
                List.of("Java 21", "Spring Boot", "MySQL 8"),
                1,
                4
        );

        int withEdu = SkillAnalyzerUtil.calculateMatchScore(
                List.of("Java 21", "Spring Boot", "MySQL 8", "JWT"),
                List.of("Java 21", "Spring Boot", "MySQL 8"),
                5,
                3,
                List.of("B.Tech in Computer Science"),
                List.of("B.Tech degree")
        );

        assertTrue(high >= 90);
        assertTrue(withEdu >= high);
        assertTrue(low < 40);
    }

    @Test
    void evaluateResumeText_scoresSectionsSkillsAndMetrics() {
        String resume = """
                Summary: Senior Backend Engineer
                Experience: Reduced API latency by 45% across 12 microservices using Java 21, Spring Boot, and MySQL 8.
                Skills: Java 21, Spring Boot, Docker, Kubernetes, Git
                Education: B.Tech Computer Science
                """;
        SkillAnalyzerUtil.ResumeMetrics metrics = SkillAnalyzerUtil.evaluateResumeText(resume, List.of("REST APIs"));

        assertTrue(metrics.overallScore() >= 70);
        assertTrue(metrics.atsCompatibility() >= 75);
        assertTrue(metrics.detectedSkills().contains("REST APIs"));
        assertTrue(metrics.detectedSkills().contains("Spring Boot"));
        assertTrue(metrics.identifiedEducation().stream().anyMatch(e -> e.contains("B.Tech")));
        assertTrue(metrics.identifiedExperience().stream().anyMatch(e -> e.contains("Engineer")));
        assertTrue(!metrics.formattingSuggestions().isEmpty());
    }
}
