# CareerNova AI

**Tagline:** *Your Skills. Your Future. Your Career.*

CareerNova AI is an AI-powered commercial job portal connecting skilled professionals with verified employers through intelligent job matching, Apache PDFBox resume extraction, skill gap insights, and role-based Candidate, Recruiter, and Admin dashboards.

---

## Technology Stack

### Frontend
- **React.js 18** + **Vite 6**
- **HTML5 / CSS3 / JavaScript (ES6+)**
- **React Router (`HashRouter`)** for static GitHub Pages compatibility
- **Axios** (`src/services/apiClient.js`) with JWT Bearer interceptor
- **Lucide Icons**

### Backend
- **Java 21** (Eclipse Temurin)
- **Spring Boot 3.4.3** (Web, Security, Data JPA, Validation, Actuator)
- **JWT (`jjwt 0.12.6`)** + **BCrypt** + persisted token revocation
- **Apache PDFBox 3.0.4** for PDF text extraction + External AI service with `RULE_BASED` fallback
- **Flyway** (`V1`–`V5` MySQL 8 migrations) & **Maven**

### Database & Hosting Architecture
```text
GitHub Pages (React + Vite HashRouter)
        │  HTTPS REST + JWT (VITE_API_BASE_URL)
        ▼
Render Docker Web Service (Spring Boot 3.4.3 / Java 21)
        │  JDBC + TLS (DB_URL, DB_USERNAME, DB_PASSWORD)
        ▼
Externally Hosted MySQL 8 Database (careernova_ai)
```

---

## Project Structure

```text
CareerNova-AI/
├── .github/workflows/deploy-frontend.yml   # GitHub Pages build & deploy workflow
├── .gitignore                              # Excludes secrets, .env*, build outputs, uploads
├── render.yaml                             # Render Docker service + persistent disk blueprint
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   ├── .env.development
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── Dockerfile                          # Multi-stage Java 21 + Maven production image
│   ├── .dockerignore
│   ├── src/main/java/com/careernova/
│   ├── src/main/resources/
│   │   ├── db/migration/                   # Flyway V1–V5 MySQL 8 scripts
│   │   ├── application.properties
│   │   ├── application-dev.properties
│   │   └── application-prod.properties
│   └── pom.xml
├── docs/
│   ├── CareerNova-AI-Auth.postman_collection.json
│   └── TESTING_REPORT.md
└── README.md
```

---

## Local Development

### 1. Frontend (React + Vite)
```bash
cd CareerNova-AI/frontend
npm install
npm run dev
```
*(On Windows PowerShell if execution policy blocks `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`.)*

### 2. Local MySQL 8 + Backend (Spring Boot)
```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/careernova_ai?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&createDatabaseIfNotExist=true"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-local-mysql-password>"
$env:ADMIN_EMAIL = "admin@careernova.local"
$env:ADMIN_PASSWORD = "<secure-admin-password>"
cd CareerNova-AI\backend
mvn spring-boot:run
```

---

## Production Deployment Guide

### Stage 1: Push Source Code to GitHub (Zero Secrets)
1. Verify `.gitignore` excludes `.env`, `.env.*` (except `.env.example` / `.env.development`), `*.pem`, `*.key`, `backend/target/`, `frontend/dist/`, and `uploads/`.
2. Double-check `git status` before pushing: never stage credentials, database passwords, JWT secrets, or AI keys.
3. Push the `main` branch to your GitHub repository:
   ```bash
   cd CareerNova-AI
   git add .
   git commit -m "Prepare CareerNova AI for production deployment"
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

### Stage 2: Provision External Hosted MySQL 8 Database
Create a managed MySQL 8 database (e.g., Aiven, Railway MySQL, PlanetScale/AWS RDS, DigitalOcean Managed MySQL, or Clever Cloud) and note:
- **Database name:** `careernova_ai`
- **Compatibility:** MySQL 8.0+ (`utf8mb4` character set).
- **TLS / SSL JDBC URL:** Enable TLS in your JDBC connection string:
  ```text
  jdbc:mysql://<db-host>:<db-port>/careernova_ai?sslMode=REQUIRED&serverTimezone=UTC&useUnicode=true&characterEncoding=UTF-8
  ```
- **Network Access:** Allow inbound TCP traffic on the MySQL port (typically `3306` or provider-assigned port) from your Render/Docker outbound IPs (or provider-trusted CIDR). The GitHub Pages frontend never connects directly to MySQL.
- **Flyway Migrations:** `application.properties` enables Flyway (`V1`–`V5`) and `application-prod.properties` enforces `spring.jpa.hibernate.ddl-auto=validate`, so tables, indexes, foreign keys, and default job categories migrate automatically on first backend startup.

### Stage 3: Deploy Spring Boot Backend on Render (Docker)
1. Create a **New Web Service** (or Blueprint from `render.yaml`) connected to your GitHub repository with:
   - **Runtime:** `Docker`
   - **Root Directory:** `backend`
   - **Dockerfile Path:** `./Dockerfile`
   - **Health Check Path:** `/api/health`
   - **Persistent Disk:** Mount `/var/data/careernova/resumes` (1 GB+) so uploaded PDF resumes persist across redeploys. *(Alternatively, extend `ResumeService` to write objects to S3/Cloudflare R2 if scaling horizontally.)*
2. Configure **Environment Variables** in Render (never commit values):
   - `SPRING_PROFILES_ACTIVE=prod`
   - `DB_URL=jdbc:mysql://<db-host>:<db-port>/careernova_ai?sslMode=REQUIRED&serverTimezone=UTC`
   - `DB_USERNAME=<mysql-username>`
   - `DB_PASSWORD=<mysql-password>`
   - `JWT_SECRET=<base64-or-32plus-char-random-secret>`
   - `CORS_ALLOWED_ORIGINS=https://<your-github-username>.github.io`
   - `RESUME_UPLOAD_DIR=/var/data/careernova/resumes`
   - `ADMIN_EMAIL=<initial-admin-email>`
   - `ADMIN_PASSWORD=<strong-initial-admin-password>`
   - `AI_API_KEY=<optional-gemini-api-key>` *(if omitted, backend cleanly uses `RULE_BASED` analysis mode)*
3. Wait for Render to build `backend/Dockerfile` (`Java 21` + Maven) and verify `GET https://<your-render-service>.onrender.com/api/health` returns `200 OK` with `"status": "UP"`.

### Stage 4: Connect & Deploy React Frontend on GitHub Pages
1. In your GitHub repository go to **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
2. Go to **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com` *(exact deployed Render URL, no trailing slash)*
3. Run the workflow `.github/workflows/deploy-frontend.yml` (push to `frontend/**` on `main` or trigger **workflow_dispatch** manually in **Actions**).
4. Once `deploy` completes, access your public site at:
   `https://<your-github-username>.github.io/<your-repo>/`

*(Note: Ensure Render's `CORS_ALLOWED_ORIGINS` matches `https://<your-github-username>.github.io` — browsers send origin without subpath.)*

---

## Final Production Smoke-Test Checklist

Verify each flow on the live public URLs before declaring deployment complete:
1. Public homepage loads over HTTPS (`/#/`), job categories & sections render cleanly without console/CORS errors.
2. Candidate registration (`/#/register`) persists user + profile into MySQL and returns JWT.
3. Candidate login (`/#/candidate/login`) succeeds and opens Candidate Dashboard with real DB counts.
4. Recruiter login (`/#/recruiter/login`) & posting a new job (`/#/recruiter/jobs/new`) persists to `jobs`.
5. Public/Candidate job listings & filters return live records from MySQL.
6. Candidate job application persists into `applications` and updates applicant counts on Recruiter Dashboard.
7. Data persists across browser refresh & backend restart (MySQL verification).
8. Candidate PDF resume upload (`/#/candidate/resume-upload`) writes PDF to persistent storage and extracts text via Apache PDFBox.
9. AI Resume Analyzer, Skill Gap Analysis, and Job Recommendations display scored output (`EXTERNAL_AI` or clearly labeled `RULE_BASED`).
10. Admin login (`/#/admin/login`) loads Admin Dashboard (`totalCandidates`, `totalRecruiters`, `totalJobs`, `totalApplications`, `companyStatistics`, `platformActivity`) and employer verification updates MySQL state.
