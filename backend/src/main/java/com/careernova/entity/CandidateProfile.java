package com.careernova.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "candidate_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CandidateProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 40)
    private String phone;

    @Column(nullable = false, length = 160)
    private String location;

    @Column(length = 200)
    private String headline;

    @Column(name = "experience_years", nullable = false)
    private int experienceYears;

    @Column(name = "expected_salary", length = 100)
    private String expectedSalary;

    @Column(name = "preferred_work_mode", nullable = false, length = 40)
    @Builder.Default
    private String preferredWorkMode = "Hybrid";

    @Column(name = "portfolio_url", length = 255)
    private String portfolioUrl;

    @Column(name = "linkedin_url", length = 255)
    private String linkedinUrl;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "recruiter_visible", nullable = false)
    @Builder.Default
    private boolean recruiterVisible = true;

    @Column(name = "job_alerts_enabled", nullable = false)
    @Builder.Default
    private boolean jobAlertsEnabled = true;

    @Column(name = "ai_digest_enabled", nullable = false)
    @Builder.Default
    private boolean aiDigestEnabled = true;

    @OneToMany(mappedBy = "candidateProfile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<CandidateSkill> candidateSkills = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.preferredWorkMode == null || this.preferredWorkMode.isBlank()) {
            this.preferredWorkMode = "Hybrid";
        }
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
        if (this.preferredWorkMode == null || this.preferredWorkMode.isBlank()) {
            this.preferredWorkMode = "Hybrid";
        }
    }
}
