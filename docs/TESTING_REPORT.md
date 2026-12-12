# CareerNova AI — Complete Testing Report

**Date:** 2026-12-12  
**Workspace:** `CareerNova-AI/`

---

## 1. Executive Summary & Deployment Readiness

- **Backend JUnit 5 & Mockito Suite (`mvn test`, `@ActiveProfiles("test")`):** **24 / 24 tests passed** (`0` failures, `0` errors, `0` skipped).
- **Frontend Production Build (`npm.cmd run build`):** **PASS** (`1733` modules transformed cleanly in `3.99s`).
- **Live Browser Integration (React `http://localhost:5173` ↔ Spring Boot `http://localhost:8080` on H2 MySQL-mode `test` profile):** **PASS** across Homepage, Navigation, Recruiter/Candidate/Admin Registration & Login, Job Search & Filtering, Job Application, PDF Resume Upload & AI Resume Analyzer, all three Role Dashboards, and Desktop/Mobile responsive viewports (`0` console errors, `0` 4xx/5xx API failures).
- **Live MySQL 8 Database Check (`MySQL80` service on `localhost:3306`):** **BLOCKED ON LOCAL CREDENTIALS** — Windows service `MySQL80` is `Running` on port `3306`, but `DB_USERNAME` / `DB_PASSWORD` are unset in environment variables and `mysql.exe -u root` fails with `ERROR 1045 (28000): Access denied for user 'root'@'localhost' (using password: NO)`. Therefore, end-to-end live Spring Boot startup against MySQL 8 and Flyway execution on MySQL 8 must be verified locally with valid `DB_USERNAME` / `DB_PASSWORD` before deploying to Render.

---

## 2. Defects Found & Fixed During Testing

| Severity | Component | Defect Found | Resolution Applied |
| --- | --- | --- | --- |
| **High** | Frontend (`CandidateDashboardPage.jsx`) | Four dashboard quick-links pointed to nonexistent routes (`/candidate/tracking`, `/candidate/ai-resume`, `/candidate/resume`, `/candidate/recommendations`), and the `workMode` filter failed to match hyphenated `"On-site"` roles. | Updated routes to `/candidate/applications`, `/candidate/ai-resume-analyzer`, `/candidate/resume-upload`, and `/candidate/ai-recommendations`; normalized `workMode` comparison; made mini resume stat grid responsive (`auto-fit`). |
| **High** | Backend (`JobService.java`, repositories) | Invalid `JobStatus` enum input threw `IllegalArgumentException` (`500` instead of `400`), and `deleteJob(id)` could trigger FK violations when child `saved_jobs` or `applications` existed in JPA/H2 `create-drop`. | Converted invalid `JobStatus` parsing to `BadRequestException` (`400`) and added ordered cleanup of `ApplicationEvent`, `JobApplication`, and `SavedJob` rows before job deletion. |
| **High** | Backend (`GlobalExceptionHandler.java`) | Missing multipart parts, missing query parameters, invalid enum query arguments, unsupported media types, unsupported HTTP methods, and DB constraint violations fell through to `500 Internal Server Error`. | Added explicit `@ExceptionHandler` mappings returning `400`, `405`, `409`, and `415`, and added SLF4J error logging on unhandled `500` errors. |
| **Medium** | Frontend UI (`CandidateDashboardPage.jsx`, `homepage.css`, `portal.css`, `JobDetailsPage.jsx`) | Extracted skill badges used unstyled `.tag-list`/`.tag` classes, mobile nav drawer stayed open when resizing to desktop (`>1024px`), toast notifications overlapped the top-right profile pill, and empty Responsibilities/Requirements rendered blank headings. | Switched dashboard skills to `.job-card__skills` / `.skill-pill`, hid `.navbar__mobile-drawer` at `min-width: 1025px`, anchored `.toast-stack` to bottom-right, and conditionally rendered non-empty bullet sections. |

---

## 3. Backend JUnit 5 & Mockito Test Results

Command executed: `mvn.cmd test` (`@ActiveProfiles("test")`, isolated H2 `MODE=MySQL` datasource).

| Test Suite | Type | Tests | Passed | Scope Covered |
| --- | --- | ---: | ---: | --- |
| `AuthIntegrationTest` | Integration (`MockMvc`) | 1 | 1 | Registration (`POST /api/auth/register`), BCrypt password hashing, duplicate email `409`, login (`POST /api/auth/login`), JWT revocation on logout (`401`), seeded `ADMIN` bootstrap login |
| `CareerNovaIntegrationTest` | Integration (`MockMvc`) | 4 | 4 | `/api/health`, public job search & filters, candidate/recruiter role APIs, full application workflow, admin verification & statistics |
| `DashboardIntegrationTest` | Integration (`MockMvc`) | 1 | 1 | `GET /api/candidate/dashboard`, `GET /api/recruiter/dashboard`, `GET /api/admin/dashboard` live counts, `401` unauthenticated & `403` cross-role RBAC |
| `DatabaseAndSecurityIntegrationTest` | Integration (`MockMvc` + JPA) | 2 | 2 | CRUD lifecycle, `Job` delete cascade with `SavedJob`/`JobApplication`/`ApplicationEvent`, `DataIntegrityViolationException` on unique company name & missing FK, `401`/`403` RBAC matrix, `400` input & file-upload validation, secret non-exposure |
| `JobManagementIntegrationTest` | Integration (`MockMvc`) | 1 | 1 | Recruiter job create/edit/delete ownership (`403` for other recruiters/candidates), duplicate application `409`, stage transitions (`APPLIED` → `SHORTLISTED` → `SELECTED`), saved jobs |
| `PdfResumeAiIntegrationTest` | Integration (`MockMvc`) | 1 | 1 | Real Apache PDFBox PDF generation & upload, text extraction, AI compatibility/skill-gap/recommendations, honest `RULE_BASED` fallback disclosure |
| `AuthServiceTest` | Unit (JUnit + Mockito) | 3 | 3 | Mocked registration, duplicate email `ConflictException`, login credential validation |
| `JobServiceTest` | Unit (JUnit + Mockito) | 4 | 4 | Category resolution, invalid `JobStatus` → `BadRequestException`, ownership `ForbiddenException`, child cleanup on `deleteJob` |
| `ResumeServiceTest` | Unit (JUnit + Mockito) | 4 | 4 | Empty file, non-`.pdf` extension, non-PDF MIME type, and missing `%PDF-` magic signature rejection |
| `SkillAnalyzerUtilTest` | Unit (JUnit) | 3 | 3 | Skill extraction, experience parsing, compatibility match scoring |
| **Total** | | **24** | **24** | **0 failures, 0 errors, 0 skipped** |

---

## 4. Security & Validation Audit Checklist

- **Unauthorized API Access (`401`):** Verified on `/api/candidate/**`, `/api/recruiter/**`, and `/api/admin/**` without `Authorization` header and after `/api/auth/logout` token revocation.
- **Role-Based Authorization (`403`):** Verified cross-role blocks across `CANDIDATE`, `RECRUITER`, and `ADMIN` roles (`SecurityConfig` + `@PreAuthorize`), plus recruiter job ownership enforcement.
- **Input Validation (`400`):** Verified DTO `@Valid` checks on registration/login/jobs (`validationErrors` payload), malformed JSON, missing request parts, and invalid enum status strings.
- **File Upload Validation (`400`):** Enforced `.pdf` extension check, allowed MIME type check (`application/pdf` / `application/octet-stream`), `%PDF-` binary signature check, `5MB` multipart cap (`application.properties`), and non-blank PDFBox text check.
- **Secret Exposure Check:** Verified zero hardcoded API keys, JWT secrets, or localhost URLs in `frontend/src/**` and `application-prod.properties`, and asserted `passwordHash` and raw passwords never appear in `/api/auth/**` or profile payloads.

---

## 5. Live Frontend ↔ Backend Integration & Responsive Testing

Tested in headless/webview browser at `http://localhost:5173` against Spring Boot (`test` profile on port `8080`, CORS `http://localhost:5173`, `ADMIN_EMAIL` / `ADMIN_PASSWORD` configured for session):

1. **Homepage (`/`):** Hero section, search bar, 20 job categories, featured companies, featured openings, AI career features, and footer rendered cleanly (`0` console errors). Desktop (`1280x800`) and mobile (`390x844`) layouts had zero horizontal overflow; hamburger drawer functioned properly.
2. **Recruiter Flow:** Registered `browser.recruiter@careernova.local`, posted `Cloud Java Engineer` (`Hybrid`, `Bengaluru, IN`, `18L - 25L`, deadline `2026-12-30`), logged in/out cleanly, and verified `Total Posted Jobs: 1`, `Active Jobs: 1`, `Total Applicants: 1`, and stage/job charts on `/recruiter/dashboard`.
3. **Candidate Flow:** Registered `browser.cand@careernova.local`, searched/filtered `Cloud Java` in `Bengaluru` on `/candidate/jobs`, applied on `/candidate/jobs/1`, uploaded `sample-resume.pdf` (`1024` bytes) on `/candidate/resume-upload`, verified extracted score `89/100`, `ATS Structure: 91%`, `Job Compatibility: 86%`, education/experience, and `Rule-Based Analysis` disclosure on `/candidate/ai-resume-analyzer`, and verified live dashboard KPIs & charts on `/candidate/dashboard`.
4. **Admin Flow:** Logged in at `/admin/login`, verified `Total Candidates: 1`, `Total Recruiters: 1`, `Total Jobs: 1`, `Total Applications: 1`, `Company Statistics` chart (`Pending: 1`), `Application Pipeline Breakdown` chart, and 5 chronological `Platform Activity` events on `/admin/dashboard`.

---

## 6. Pending Verification Before Deployment

To verify **Spring Boot ↔ MySQL 8** and **Flyway migrations (`V1`–`V5`)** against local `MySQL80`:

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-mysql-password>"
$env:ADMIN_EMAIL = "admin@careernova.local"
$env:ADMIN_PASSWORD = "<secure-admin-password>"
cd CareerNova-AI\backend
mvn spring-boot:run
```

Confirm Flyway applies `V1`–`V5`, Hibernate `ddl-auto=validate` succeeds, and `GET http://localhost:8080/api/health` returns `200 OK` before proceeding to Render / GitHub Pages deployment.
