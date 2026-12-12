package com.careernova.service;

import com.careernova.dto.ai.ResumeDto;
import com.careernova.entity.CandidateProfile;
import com.careernova.entity.Job;
import com.careernova.entity.JobStatus;
import com.careernova.entity.Resume;
import com.careernova.entity.ResumeAnalysis;
import com.careernova.entity.User;
import com.careernova.exception.BadRequestException;
import com.careernova.exception.ResourceNotFoundException;
import com.careernova.repository.CandidateProfileRepository;
import com.careernova.repository.JobRepository;
import com.careernova.repository.ResumeAnalysisRepository;
import com.careernova.repository.ResumeRepository;
import com.careernova.repository.UserRepository;
import com.careernova.util.SecurityUtils;
import com.careernova.util.SkillAnalyzerUtil;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final JobRepository jobRepository;
    private final ExternalAiService externalAiService;

    @Value("${app.upload.resume-dir:uploads/resumes}")
    private String resumeUploadDir;

    @Transactional
    public ResumeDto uploadResume(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("PDF resume file must not be empty.");
        }

        String originalName = file.getOriginalFilename() == null
                ? "resume.pdf"
                : Paths.get(file.getOriginalFilename()).getFileName().toString();

        if (!originalName.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new BadRequestException("Only PDF (.pdf) resume files are accepted.");
        }

        String contentType = file.getContentType();
        if (contentType != null && !contentType.equalsIgnoreCase("application/pdf")
                && !contentType.equalsIgnoreCase("application/octet-stream")) {
            throw new BadRequestException("Invalid content type. Upload a valid PDF document.");
        }

        byte[] rawBytes;
        try {
            rawBytes = file.getBytes();
        } catch (IOException ex) {
            throw new BadRequestException("Unable to read uploaded PDF bytes.");
        }

        if (!hasPdfMagicHeader(rawBytes)) {
            throw new BadRequestException("Invalid PDF file signature. Please upload a genuine PDF file.");
        }

        String extractedText = extractTextWithPdfBox(rawBytes);
        if (extractedText.isBlank()) {
            throw new BadRequestException("No extractable text found in the uploaded PDF resume.");
        }

        Long candidateId = SecurityUtils.requireCurrentUserId();
        User candidate = userRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found."));
        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateId).orElse(null);

        Path targetPath;
        try {
            Path dirPath = Paths.get(resumeUploadDir).toAbsolutePath().normalize();
            Files.createDirectories(dirPath);
            String storedFileName = candidateId + "-" + UUID.randomUUID() + "-"
                    + originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
            targetPath = dirPath.resolve(storedFileName);
            Files.write(targetPath, rawBytes);
        } catch (IOException ex) {
            throw new BadRequestException("Failed to store uploaded PDF resume file.");
        }

        List<Resume> existingResumes = resumeRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId);
        existingResumes.forEach(r -> r.setActive(false));
        resumeRepository.saveAll(existingResumes);

        Resume savedResume = resumeRepository.save(Resume.builder()
                .candidate(candidate)
                .fileName(originalName)
                .contentType("application/pdf")
                .fileSize(file.getSize())
                .storagePath(targetPath.toString())
                .extractedText(extractedText)
                .active(true)
                .build());

        ResumeAnalysis savedAnalysis = analyzeAndPersist(savedResume, candidate, profile, extractedText);
        return toDto(savedResume, savedAnalysis);
    }

    @Transactional(readOnly = true)
    public List<ResumeDto> listCandidateResumes() {
        Long candidateId = SecurityUtils.requireCurrentUserId();
        return resumeRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId).stream()
                .map(resume -> {
                    ResumeAnalysis analysis = resumeAnalysisRepository.findByResumeId(resume.getId()).orElse(null);
                    return toDto(resume, analysis);
                })
                .toList();
    }

    public ResumeDto toDto(Resume resume, ResumeAnalysis analysis) {
        return new ResumeDto(
                resume.getId(),
                resume.getFileName(),
                resume.getContentType(),
                resume.getFileSize(),
                analysis != null ? analysis.getOverallScore() : 0,
                analysis != null ? analysis.getAtsCompatibility() : 0,
                analysis != null ? analysis.getKeywordCoverage() : 0,
                analysis != null ? analysis.getImpactScore() : 0,
                analysis != null ? SkillAnalyzerUtil.parseDelimitedList(analysis.getDetectedSkills()) : List.of(),
                resume.isActive(),
                resume.getCreatedAt()
        );
    }

    private ResumeAnalysis analyzeAndPersist(
            Resume resume, User candidate, CandidateProfile profile, String extractedText) {
        List<Job> activeJobs = jobRepository.findByStatus(JobStatus.ACTIVE);
        Set<String> marketSkillsSet = new LinkedHashSet<>();
        for (Job job : activeJobs) {
            marketSkillsSet.addAll(SkillAnalyzerUtil.parseDelimitedList(job.getRequiredSkills()));
        }
        List<String> marketSkills = new ArrayList<>(marketSkillsSet);
        List<String> profileSkills = profile == null ? List.of() : SkillAnalyzerUtil.parseDelimitedList(profile.getSkills());

        Optional<ExternalAiService.ExternalAiResult> aiResultOpt =
                externalAiService.analyzeResume(extractedText, marketSkills);

        SkillAnalyzerUtil.ResumeMetrics ruleMetrics =
                SkillAnalyzerUtil.evaluateResumeText(extractedText, profileSkills);

        String analysisMode;
        String analysisLabel;
        List<String> detectedSkills;
        List<String> education;
        List<String> experience;
        List<String> strengths;
        List<String> improvements;
        List<String> formattingSuggestions;
        List<String> missingSkills;
        int atsCompatibility;
        int keywordCoverage;
        int impactScore;

        if (aiResultOpt.isPresent()) {
            ExternalAiService.ExternalAiResult ai = aiResultOpt.get();
            analysisMode = "EXTERNAL_AI";
            analysisLabel = "External AI Analysis (" + externalAiService.getModelName() + ")";
            detectedSkills = ai.technicalSkills().isEmpty() ? ruleMetrics.detectedSkills() : ai.technicalSkills();
            education = ai.education().isEmpty() ? ruleMetrics.identifiedEducation() : ai.education();
            experience = ai.experience().isEmpty() ? ruleMetrics.identifiedExperience() : ai.experience();
            strengths = ai.strengths().isEmpty() ? buildRuleStrengths(ruleMetrics) : ai.strengths();
            improvements = ai.improvements().isEmpty() ? buildRuleImprovements(ruleMetrics) : ai.improvements();
            formattingSuggestions = ai.formattingSuggestions().isEmpty()
                    ? ruleMetrics.formattingSuggestions()
                    : ai.formattingSuggestions();
            missingSkills = ai.missingSkills().isEmpty()
                    ? computeMissingSkills(detectedSkills, marketSkills)
                    : ai.missingSkills();
            atsCompatibility = ai.atsCompatibility();
            keywordCoverage = ai.keywordCoverage();
            impactScore = ai.impactScore();
        } else {
            analysisMode = "RULE_BASED";
            analysisLabel = "Rule-Based Analysis (External AI service not configured or unavailable)";
            detectedSkills = ruleMetrics.detectedSkills();
            education = ruleMetrics.identifiedEducation();
            experience = ruleMetrics.identifiedExperience();
            strengths = buildRuleStrengths(ruleMetrics);
            improvements = buildRuleImprovements(ruleMetrics);
            formattingSuggestions = ruleMetrics.formattingSuggestions();
            missingSkills = computeMissingSkills(detectedSkills, marketSkills);
            atsCompatibility = ruleMetrics.atsCompatibility();
            keywordCoverage = ruleMetrics.keywordCoverage();
            impactScore = ruleMetrics.impactScore();
        }

        int overallScore = Math.round((atsCompatibility + keywordCoverage + impactScore) / 3.0f);
        int candidateYears = profile == null ? 0 : profile.getExperienceYears();
        int jobCompatibilityScore = computeJobCompatibilityScore(activeJobs, detectedSkills, candidateYears, education, overallScore);

        return resumeAnalysisRepository.save(ResumeAnalysis.builder()
                .resume(resume)
                .candidate(candidate)
                .overallScore(overallScore)
                .atsCompatibility(atsCompatibility)
                .keywordCoverage(keywordCoverage)
                .impactScore(impactScore)
                .jobCompatibilityScore(jobCompatibilityScore)
                .analysisMode(analysisMode)
                .analysisLabel(analysisLabel)
                .detectedSkills(SkillAnalyzerUtil.joinComma(detectedSkills))
                .identifiedEducation(SkillAnalyzerUtil.joinLines(education))
                .identifiedExperience(SkillAnalyzerUtil.joinLines(experience))
                .strengths(SkillAnalyzerUtil.joinLines(strengths))
                .improvements(SkillAnalyzerUtil.joinLines(improvements))
                .formattingSuggestions(SkillAnalyzerUtil.joinLines(formattingSuggestions))
                .missingSkills(SkillAnalyzerUtil.joinComma(missingSkills))
                .build());
    }

    private List<String> computeMissingSkills(List<String> candidateSkills, List<String> marketSkills) {
        Set<String> lower = new LinkedHashSet<>();
        candidateSkills.forEach(s -> lower.add(s.toLowerCase(Locale.ROOT)));
        return marketSkills.stream()
                .filter(req -> lower.stream().noneMatch(c -> c.contains(req.toLowerCase(Locale.ROOT)) || req.toLowerCase(Locale.ROOT).contains(c)))
                .limit(10)
                .toList();
    }

    private int computeJobCompatibilityScore(
            List<Job> activeJobs,
            List<String> skills,
            int years,
            List<String> education,
            int fallbackScore) {
        if (activeJobs.isEmpty()) {
            return fallbackScore;
        }
        return (int) Math.round(activeJobs.stream()
                .mapToInt(job -> SkillAnalyzerUtil.calculateMatchScore(
                        skills,
                        SkillAnalyzerUtil.parseDelimitedList(job.getRequiredSkills()),
                        years,
                        job.getMinExperienceYears(),
                        education,
                        SkillAnalyzerUtil.parseDelimitedList(job.getRequirements())))
                .average()
                .orElse(fallbackScore));
    }

    private boolean hasPdfMagicHeader(byte[] bytes) {
        if (bytes == null || bytes.length < 5) {
            return false;
        }
        String header = new String(bytes, 0, 5, StandardCharsets.US_ASCII);
        return "%PDF-".equals(header);
    }

    private String extractTextWithPdfBox(byte[] rawBytes) {
        try (PDDocument document = Loader.loadPDF(rawBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            String cleaned = text == null ? "" : text.replaceAll("[\\t\\x0B\\f]+", " ").trim();
            return cleaned.length() > 16000 ? cleaned.substring(0, 16000) : cleaned;
        } catch (IOException ex) {
            throw new BadRequestException("Invalid or corrupted PDF resume file.");
        }
    }

    private List<String> buildRuleStrengths(SkillAnalyzerUtil.ResumeMetrics metrics) {
        List<String> strengths = new ArrayList<>();
        if (metrics.atsCompatibility() >= 75) {
            strengths.add("Clear section structure compatible with automated ATS screening.");
        }
        if (metrics.detectedSkills().size() >= 5) {
            strengths.add("Detected " + metrics.detectedSkills().size() + " recognized technical skills.");
        }
        if (!metrics.identifiedEducation().isEmpty()) {
            strengths.add("Education qualifications clearly identified.");
        }
        if (metrics.impactScore() >= 70) {
            strengths.add("Includes measurable engineering or delivery metrics.");
        }
        if (strengths.isEmpty()) {
            strengths.add("PDF text extracted and indexed for skill-based job matching.");
        }
        return strengths;
    }

    private List<String> buildRuleImprovements(SkillAnalyzerUtil.ResumeMetrics metrics) {
        List<String> improvements = new ArrayList<>();
        if (metrics.atsCompatibility() < 80) {
            improvements.add("Include standard headings such as Summary, Experience, Skills, and Education.");
        }
        if (metrics.keywordCoverage() < 80) {
            improvements.add("Explicitly list backend frameworks, databases, and cloud technologies used.");
        }
        if (metrics.impactScore() < 80) {
            improvements.add("Add quantifiable metrics (latency, throughput, cost savings, or test coverage).");
        }
        if (metrics.identifiedEducation().isEmpty()) {
            improvements.add("Add degree title, major, and institution under an Education heading.");
        }
        if (metrics.identifiedExperience().isEmpty()) {
            improvements.add("Clarify job titles, years of experience, and primary responsibilities.");
        }
        return improvements;
    }
}
