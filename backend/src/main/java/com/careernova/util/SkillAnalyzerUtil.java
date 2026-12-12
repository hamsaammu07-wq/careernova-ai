package com.careernova.util;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Deterministic skill extraction, resume structure evaluation, education/experience parsing,
 * and job compatibility scoring helpers.
 */
public final class SkillAnalyzerUtil {

    private static final List<String> KNOWN_SKILLS = List.of(
            "Java 21", "Java", "Spring Boot", "Spring Security", "Spring Data JPA",
            "Hibernate", "MySQL 8", "MySQL", "PostgreSQL", "SQL", "REST APIs",
            "JWT", "Microservices", "React.js", "React", "Vite", "JavaScript",
            "TypeScript", "HTML5", "CSS3", "React Router", "Axios", "Python",
            "PyTorch", "TensorFlow", "NLP", "Machine Learning", "MLOps", "Data Science",
            "Power BI", "Tableau", "Docker", "Kubernetes", "AWS", "Azure", "GCP",
            "CI/CD", "Terraform", "Git", "Maven", "Kafka", "Redis", "JUnit", "Mockito",
            "Cybersecurity", "UI/UX", "Figma", "Android", "Flutter"
    );

    private static final List<String> EDUCATION_PATTERNS = List.of(
            "Ph.D", "PhD", "Master", "M.Tech", "M.Sc", "MCA", "MBA", "M.E",
            "Bachelor", "B.Tech", "B.E", "B.Sc", "BCA", "B.Com",
            "Computer Science", "Information Technology", "Software Engineering", "Data Science"
    );

    private static final Pattern METRIC_PATTERN = Pattern.compile("\\b\\d+(?:%|x|\\+|ms|s|k|m)?\\b", Pattern.CASE_INSENSITIVE);
    private static final Pattern YEARS_EXP_PATTERN = Pattern.compile("(\\d+)\\+?\\s*(?:years?|yrs?)\\b", Pattern.CASE_INSENSITIVE);
    private static final Pattern EMAIL_PATTERN = Pattern.compile("[\\w.+-]+@[\\w.-]+\\.[a-zA-Z]{2,}");

    private SkillAnalyzerUtil() {
    }

    public static List<String> parseDelimitedList(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split("[,\\n]+"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
    }

    public static List<String> parseLines(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split("\\r?\\n"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
    }

    public static String joinComma(Collection<String> items) {
        if (items == null || items.isEmpty()) {
            return "";
        }
        return items.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .reduce((a, b) -> a + ", " + b)
                .orElse("");
    }

    public static String joinLines(Collection<String> items) {
        if (items == null || items.isEmpty()) {
            return "";
        }
        return items.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .reduce((a, b) -> a + "\n" + b)
                .orElse("");
    }

    public static List<String> extractSkillsFromText(String text) {
        if (text == null || text.isBlank()) {
            return List.of();
        }
        String normalized = text.toLowerCase(Locale.ROOT);
        Set<String> matched = new LinkedHashSet<>();
        for (String skill : KNOWN_SKILLS) {
            String needle = skill.toLowerCase(Locale.ROOT);
            if (normalized.contains(needle)) {
                matched.add(skill);
            }
        }
        return new ArrayList<>(matched);
    }

    public static List<String> extractEducation(String text) {
        if (text == null || text.isBlank()) {
            return List.of();
        }
        Set<String> found = new LinkedHashSet<>();
        String[] lines = text.split("\\r?\\n");
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) continue;
            for (String keyword : EDUCATION_PATTERNS) {
                if (trimmed.toLowerCase(Locale.ROOT).contains(keyword.toLowerCase(Locale.ROOT))) {
                    found.add(trimmed.length() > 140 ? trimmed.substring(0, 140) : trimmed);
                    break;
                }
            }
        }
        if (found.isEmpty()) {
            String lower = text.toLowerCase(Locale.ROOT);
            for (String keyword : EDUCATION_PATTERNS) {
                if (lower.contains(keyword.toLowerCase(Locale.ROOT))) {
                    found.add(keyword);
                }
            }
        }
        return new ArrayList<>(found).stream().limit(5).toList();
    }

    public static List<String> extractExperienceHighlights(String text) {
        if (text == null || text.isBlank()) {
            return List.of();
        }
        Set<String> highlights = new LinkedHashSet<>();
        Matcher yearsMatcher = YEARS_EXP_PATTERN.matcher(text);
        if (yearsMatcher.find()) {
            highlights.add(yearsMatcher.group(1) + "+ years of experience mentioned");
        }
        for (String line : text.split("\\r?\\n")) {
            String trimmed = line.trim();
            String lower = trimmed.toLowerCase(Locale.ROOT);
            boolean looksLikeEducation = lower.startsWith("education")
                    || lower.contains("b.tech") || lower.contains("b.e")
                    || lower.contains("m.tech") || lower.contains("m.sc")
                    || lower.contains("bachelor") || lower.contains("master")
                    || lower.contains("ph.d") || lower.contains("phd");
            if (!looksLikeEducation && trimmed.length() > 15 && (lower.contains("engineer") || lower.contains("developer")
                    || lower.contains("analyst") || lower.contains("architect") || lower.contains("intern"))) {
                highlights.add(trimmed.length() > 140 ? trimmed.substring(0, 140) : trimmed);
            }
        }
        return new ArrayList<>(highlights).stream().limit(5).toList();
    }

    public static int calculateMatchScore(
            Collection<String> candidateSkills,
            Collection<String> requiredSkills,
            int candidateYears,
            int requiredMinYears) {
        return calculateMatchScore(candidateSkills, requiredSkills, candidateYears, requiredMinYears, List.of(), List.of());
    }

    public static int calculateMatchScore(
            Collection<String> candidateSkills,
            Collection<String> requiredSkills,
            int candidateYears,
            int requiredMinYears,
            Collection<String> candidateEducation,
            Collection<String> jobRequirements) {
        if (requiredSkills == null || requiredSkills.isEmpty()) {
            return candidateYears >= requiredMinYears ? 85 : 70;
        }
        Set<String> candidateLower = new LinkedHashSet<>();
        if (candidateSkills != null) {
            candidateSkills.forEach(s -> candidateLower.add(normalizeSkill(s)));
        }

        long matchedCount = requiredSkills.stream()
                .map(SkillAnalyzerUtil::normalizeSkill)
                .filter(req -> candidateLower.stream().anyMatch(c -> c.contains(req) || req.contains(c)))
                .count();

        double skillRatio = (double) matchedCount / requiredSkills.size();
        double expBonus = candidateYears >= requiredMinYears
                ? 12.0
                : Math.max(0.0, 12.0 - (requiredMinYears - candidateYears) * 3.0);

        double eduBonus = 3.0;
        if (jobRequirements != null && !jobRequirements.isEmpty()) {
            boolean requiresDegree = jobRequirements.stream()
                    .map(r -> r.toLowerCase(Locale.ROOT))
                    .anyMatch(r -> r.contains("b.tech") || r.contains("bachelor") || r.contains("master") || r.contains("degree"));
            if (requiresDegree) {
                eduBonus = (candidateEducation != null && !candidateEducation.isEmpty()) ? 8.0 : 1.0;
            } else if (candidateEducation != null && !candidateEducation.isEmpty()) {
                eduBonus = 6.0;
            }
        }

        int rawScore = (int) Math.round(skillRatio * 80.0 + expBonus + eduBonus);
        return Math.max(15, Math.min(99, rawScore));
    }

    public static ResumeMetrics evaluateResumeText(String text, Collection<String> profileSkills) {
        String safeText = text == null ? "" : text;
        List<String> extractedSkills = extractSkillsFromText(safeText);
        Set<String> mergedSkills = new LinkedHashSet<>(extractedSkills);
        if (profileSkills != null) {
            mergedSkills.addAll(profileSkills);
        }

        List<String> education = extractEducation(safeText);
        List<String> experience = extractExperienceHighlights(safeText);

        String lower = safeText.toLowerCase(Locale.ROOT);
        int sectionHits = 0;
        for (String heading : List.of("experience", "skills", "education", "projects", "summary")) {
            if (lower.contains(heading)) {
                sectionHits++;
            }
        }
        int atsCompatibility = Math.min(98, 50 + sectionHits * 9 + (safeText.length() > 300 ? 5 : 0));
        int keywordCoverage = Math.min(98, 38 + mergedSkills.size() * 7);

        int metricMatches = 0;
        Matcher matcher = METRIC_PATTERN.matcher(safeText);
        while (matcher.find() && metricMatches < 10) {
            metricMatches++;
        }
        int impactScore = Math.min(95, 42 + metricMatches * 5);
        int overallScore = Math.round((atsCompatibility + keywordCoverage + impactScore) / 3.0f);

        List<String> formattingSuggestions = buildFormattingSuggestions(safeText, sectionHits);

        return new ResumeMetrics(
                new ArrayList<>(mergedSkills),
                education,
                experience,
                overallScore,
                atsCompatibility,
                keywordCoverage,
                impactScore,
                formattingSuggestions
        );
    }

    private static List<String> buildFormattingSuggestions(String text, int sectionHits) {
        List<String> suggestions = new ArrayList<>();
        if (!EMAIL_PATTERN.matcher(text).find()) {
            suggestions.add("Include a clearly formatted email address in the header for ATS contact parsing.");
        }
        if (sectionHits < 4) {
            suggestions.add("Use standard section headings: Summary, Technical Skills, Experience, Projects, and Education.");
        }
        if (text.length() < 350) {
            suggestions.add("Expand project and role bullet points with concrete architecture and delivery details.");
        }
        if (!text.contains("•") && !text.contains("-") && !text.contains("*")) {
            suggestions.add("Format experience achievements as concise bullet points rather than dense paragraphs.");
        }
        if (suggestions.isEmpty()) {
            suggestions.add("Formatting structure aligns cleanly with standard ATS parsers.");
        }
        return suggestions;
    }

    public static int parseMinExperienceYears(String experienceRange) {
        if (experienceRange == null || experienceRange.isBlank()) {
            return 0;
        }
        Matcher matcher = Pattern.compile("(\\d+)").matcher(experienceRange);
        return matcher.find() ? Integer.parseInt(matcher.group(1)) : 0;
    }

    private static String normalizeSkill(String skill) {
        return skill == null ? "" : skill.trim().toLowerCase(Locale.ROOT);
    }

    public record ResumeMetrics(
            List<String> detectedSkills,
            List<String> identifiedEducation,
            List<String> identifiedExperience,
            int overallScore,
            int atsCompatibility,
            int keywordCoverage,
            int impactScore,
            List<String> formattingSuggestions
    ) {
    }
}
