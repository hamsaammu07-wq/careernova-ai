package com.careernova.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(
        name = "resume_analysis",
        uniqueConstraints = @UniqueConstraint(name = "uq_resume_analysis_resume", columnNames = "resume_id")
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "resume_id", nullable = false, unique = true)
    private Resume resume;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false)
    private User candidate;

    @Column(name = "overall_score", nullable = false)
    private int overallScore;

    @Column(name = "ats_compatibility", nullable = false)
    private int atsCompatibility;

    @Column(name = "keyword_coverage", nullable = false)
    private int keywordCoverage;

    @Column(name = "impact_score", nullable = false)
    private int impactScore;

    @Column(name = "job_compatibility_score", nullable = false)
    private int jobCompatibilityScore;

    @Column(name = "analysis_mode", nullable = false, length = 30)
    @Builder.Default
    private String analysisMode = "RULE_BASED";

    @Column(name = "analysis_label", nullable = false, length = 180)
    @Builder.Default
    private String analysisLabel = "Rule-Based Analysis (External AI service not configured)";

    @Column(name = "detected_skills", columnDefinition = "TEXT")
    private String detectedSkills;

    @Column(name = "identified_education", columnDefinition = "TEXT")
    private String identifiedEducation;

    @Column(name = "identified_experience", columnDefinition = "TEXT")
    private String identifiedExperience;

    @Column(columnDefinition = "TEXT")
    private String strengths;

    @Column(columnDefinition = "TEXT")
    private String improvements;

    @Column(name = "formatting_suggestions", columnDefinition = "TEXT")
    private String formattingSuggestions;

    @Column(name = "missing_skills", columnDefinition = "TEXT")
    private String missingSkills;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.analysisMode == null || this.analysisMode.isBlank()) {
            this.analysisMode = "RULE_BASED";
        }
        if (this.analysisLabel == null || this.analysisLabel.isBlank()) {
            this.analysisLabel = "Rule-Based Analysis";
        }
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
