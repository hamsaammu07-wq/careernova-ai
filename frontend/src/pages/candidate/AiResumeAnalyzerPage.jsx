import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileWarning, Sparkles } from 'lucide-react';
import CandidateLayout from '../../layouts/CandidateLayout';
import StatCard from '../../components/portal/StatCard';
import { EmptyState, ErrorBanner, InfoBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';

export default function AiResumeAnalyzerPage() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    candidateService
      .getResumeAnalysis()
      .then((data) => {
        if (!active) return;
        setAnalysis(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'No resume analysis available yet.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CandidateLayout
      pageTitle="Resume Analyzer & Improvement"
      pageSubtitle="Inspect extracted skills, education, experience, ATS structure, and compatibility."
    >
      <ErrorBanner message={error} />

      {loading ? (
        <LoadingState message="Loading resume analysis report..." />
      ) : !analysis ? (
        <EmptyState
          title="No PDF resume analyzed yet"
          description="Upload a PDF resume first so CareerNova AI can extract text and evaluate compatibility."
          action={
            <Link to="/candidate/resume-upload" className="btn btn--primary btn--sm">
              Upload PDF Resume
            </Link>
          }
        />
      ) : (
        <>
          <InfoBanner
            message={`Analysis Mode: ${analysis.analysisLabel || analysis.analysisMode}`}
          />

          <div className="portal-stats-grid">
            <StatCard label="Overall Score" value={`${analysis.overallScore}/100`} trend={analysis.fileName} icon="Sparkles" />
            <StatCard label="ATS Structure" value={`${analysis.atsCompatibility}%`} trend="Section & layout check" icon="CheckCircle2" />
            <StatCard label="Keyword Coverage" value={`${analysis.keywordCoverage}%`} trend="Recognized technical stack" icon="FileSearch" />
            <StatCard label="Job Compatibility" value={`${analysis.jobCompatibilityScore}%`} trend="Against active jobs" icon="TrendingUp" />
          </div>

          <div className="two-col-grid">
            <section className="panel-card" style={{ display: 'grid', gap: 14 }}>
              <h2 className="panel-card__title">Identified Education</h2>
              {(analysis.identifiedEducation || []).length === 0 ? (
                <p style={{ color: 'var(--cn-slate-500)', fontSize: '0.9rem' }}>
                  No explicit degree or education lines detected in PDF text.
                </p>
              ) : (
                <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
                  {analysis.identifiedEducation.map((edu) => (
                    <li key={edu} style={{ color: 'var(--cn-slate-700)' }}>
                      {edu}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel-card" style={{ display: 'grid', gap: 14 }}>
              <h2 className="panel-card__title">Identified Experience</h2>
              {(analysis.identifiedExperience || []).length === 0 ? (
                <p style={{ color: 'var(--cn-slate-500)', fontSize: '0.9rem' }}>
                  No explicit role titles or years-of-experience lines detected in PDF text.
                </p>
              ) : (
                <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
                  {analysis.identifiedExperience.map((exp) => (
                    <li key={exp} style={{ color: 'var(--cn-slate-700)' }}>
                      {exp}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="two-col-grid">
            <section className="panel-card" style={{ display: 'grid', gap: 14 }}>
              <div className="panel-card__header" style={{ marginBottom: 0 }}>
                <div>
                  <h2 className="panel-card__title">Detected Technical Skills</h2>
                  <p className="panel-card__subtitle">Extracted from {analysis.fileName}</p>
                </div>
                <Link to="/candidate/resume-upload" className="btn btn--secondary btn--sm">
                  Upload New PDF
                </Link>
              </div>
              <div className="job-card__skills" style={{ marginBottom: 0 }}>
                {(analysis.detectedSkills || []).map((skill) => (
                  <span key={skill} className="skill-pill">
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            <section className="panel-card" style={{ display: 'grid', gap: 14 }}>
              <h2 className="panel-card__title">Missing Market Skills</h2>
              {(analysis.missingSkills || []).length === 0 ? (
                <p style={{ color: 'var(--cn-emerald-600)', fontWeight: 600 }}>
                  Your resume already covers the required skills of active postings.
                </p>
              ) : (
                <div className="job-card__skills" style={{ marginBottom: 0 }}>
                  {analysis.missingSkills.map((skill) => (
                    <span key={skill} className="status-badge status-badge--amber">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="three-col-grid">
            <section className="panel-card" style={{ display: 'grid', gap: 12 }}>
              <h2 className="panel-card__title">Key Strengths</h2>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
                {(analysis.strengths || []).map((item) => (
                  <li key={item} style={{ color: 'var(--cn-slate-700)', fontSize: '0.9rem' }}>
                    <CheckCircle2
                      size={14}
                      color="#059669"
                      style={{ verticalAlign: 'middle', marginRight: 6 }}
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel-card" style={{ display: 'grid', gap: 12 }}>
              <h2 className="panel-card__title">Improvement Suggestions</h2>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
                {(analysis.improvements || []).map((item) => (
                  <li key={item} style={{ color: 'var(--cn-slate-700)', fontSize: '0.9rem' }}>
                    <Sparkles
                      size={14}
                      color="#2563eb"
                      style={{ verticalAlign: 'middle', marginRight: 6 }}
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel-card" style={{ display: 'grid', gap: 12 }}>
              <h2 className="panel-card__title">Formatting Suggestions</h2>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
                {(analysis.formattingSuggestions || []).map((item) => (
                  <li key={item} style={{ color: 'var(--cn-slate-700)', fontSize: '0.9rem' }}>
                    <FileWarning
                      size={14}
                      color="#d97706"
                      style={{ verticalAlign: 'middle', marginRight: 6 }}
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {(analysis.recommendedJobs || []).length > 0 && (
            <section className="panel-card" style={{ display: 'grid', gap: 14 }}>
              <div className="panel-card__header" style={{ marginBottom: 0 }}>
                <div>
                  <h2 className="panel-card__title">Relevant Job Recommendations</h2>
                  <p className="panel-card__subtitle">
                    Matched by skills, experience, education, and job requirements
                  </p>
                </div>
                <Link to="/candidate/ai-recommendations" className="btn btn--secondary btn--sm">
                  View All Matches
                </Link>
              </div>

              <div className="jobs-grid">
                {analysis.recommendedJobs.map((job) => (
                  <article key={job.id} className="job-card">
                    <div>
                      <div className="job-card__header">
                        <div>
                          <h3 className="job-card__title">{job.title}</h3>
                          <div className="job-card__company">{job.company}</div>
                        </div>
                        <span className="status-badge status-badge--blue">
                          {job.aiMatchScore ?? 0}% Fit
                        </span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--cn-slate-600)' }}>
                        {job.location} • {job.experience}
                      </p>
                    </div>
                    <div className="job-card__footer">
                      <span className="job-card__salary">{job.salary}</span>
                      <Link to={`/candidate/jobs/${job.id}`} className="job-card__link">
                        <span>View Job</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </CandidateLayout>
  );
}
