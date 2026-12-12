ALTER TABLE resume_analysis
    ADD COLUMN identified_education TEXT AFTER detected_skills,
    ADD COLUMN identified_experience TEXT AFTER identified_education,
    ADD COLUMN formatting_suggestions TEXT AFTER improvements,
    ADD COLUMN missing_skills TEXT AFTER formatting_suggestions,
    ADD COLUMN job_compatibility_score INT NOT NULL DEFAULT 0 AFTER impact_score,
    ADD COLUMN analysis_mode VARCHAR(30) NOT NULL DEFAULT 'RULE_BASED' AFTER job_compatibility_score,
    ADD COLUMN analysis_label VARCHAR(180) NOT NULL DEFAULT 'Rule-Based Analysis' AFTER analysis_mode;
