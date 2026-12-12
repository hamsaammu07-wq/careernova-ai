import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Sparkles } from 'lucide-react';
import CandidateLayout from '../../layouts/CandidateLayout';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';

export default function AiRecommendationsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    candidateService
      .getRecommendations(12)
      .then((list) => {
        if (!active) return;
        setJobs(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load AI recommendations.'));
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
      pageTitle="AI Job Recommendations"
      pageSubtitle="Roles prioritized by semantic skill overlap and experience compatibility."
    >
      <ErrorBanner message={error} />

      {loading ? (
        <LoadingState message="Computing AI role recommendations..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No recommendations available yet"
          description="Update your profile skills or wait for employers to post active roles."
        />
      ) : (
        <div className="jobs-grid">
          {jobs.map((job) => (
            <article key={job.id} className="job-card">
              <div>
                <div className="job-card__header">
                  <div>
                    <h2 className="job-card__title">{job.title}</h2>
                    <div className="job-card__company">{job.company}</div>
                  </div>
                  <span className="status-badge status-badge--blue">
                    <Sparkles size={12} style={{ marginRight: 4 }} aria-hidden="true" />
                    {job.aiMatchScore ?? 0}% Match
                  </span>
                </div>

                <div className="job-card__meta">
                  <span>
                    <MapPin size={14} aria-hidden="true" />
                    {job.location}
                  </span>
                  <span>{job.workMode}</span>
                  <span>{job.experience}</span>
                </div>

                <div className="job-card__skills">
                  {(job.skills || []).map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="job-card__footer">
                <span className="job-card__salary">{job.salary}</span>
                <Link to={`/candidate/jobs/${job.id}`} className="job-card__link">
                  <span>Inspect Match</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </CandidateLayout>
  );
}
