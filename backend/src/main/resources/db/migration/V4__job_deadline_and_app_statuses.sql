ALTER TABLE jobs
    ADD COLUMN application_deadline DATE NULL AFTER requirements;

ALTER TABLE applications
    MODIFY COLUMN status VARCHAR(30) NOT NULL DEFAULT 'APPLIED';
