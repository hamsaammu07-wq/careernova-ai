import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Briefcase, CheckCircle2, MapPin, Sparkles } from 'lucide-react';
import CandidateLayout from '../../layouts/CandidateLayout';
import StatusBadge from '../../components/portal/StatusBadge';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useSavedJobs } from '../../hooks/useSavedJobs';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../services/apiClient';
import { jobService } from '../../services/jobService';
import { candidateService } from '../../services/candidateService';

export default function JobDetailsPage({ publicView = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [appliedLocal, setAppliedLocal] = useState(false);

  const { isSaved, toggleSavedJob } = useSavedJobs();
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    jobService
      .getJobById(id)
      .then((data) => {
        if (!active) return;
        setJob(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load job details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleApply = async () => {
    if (!job) return;
    if (!isAuthenticated || user?.role !== 'CANDIDATE') {
      navigate('/candidate/login');
      return;
    }

    setApplying(true);
    setError('');
    try {
      await candidateService.applyToJob(job.id);
      setAppliedLocal(true);
      showSuccess(`Application submitted for ${job.title}.`);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Unable to submit application.');
      setError(msg);
      showError(msg);
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    if (!job) return;
    try {
      const savedBefore = isSaved(job.id);
      await toggleSavedJob(job.id);
      showSuccess(savedBefore ? 'Removed from saved jobs.' : 'Job saved!');
    } catch (err) {
      showError(getApiErrorMessage(err, 'Sign in as a candidate to save jobs.'));
    }
  };

  const backPath = publicView ? '/jobs' : '/candidate/jobs';

  const body = loading ? (
    <LoadingState message="Loading job details..." />
  ) : !job ? (
    <div style={{ display: 'grid', gap: 16 }}>
      <ErrorBanner message={error} />
      <EmptyState
        title="Job listing not available"
        description="This job may have been removed or the backend API is unreachable."
        action={
          <Link to={backPath} className="btn btn--primary btn--sm">
            Back to Jobs
          </Link>
        }
      />
    </div>
  ) : (
    <div style={{ display: 'grid', gap: 20 }}>
      <ErrorBanner message={error} />

      <div>
        <Link to={backPath} className="btn btn--secondary btn--sm">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Jobs</span>
        </Link>
      </div>

      <article className="panel-card" style={{ display: 'grid', gap: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
            borderBottom: '1px solid var(--cn-slate-100)',
            paddingBottom: 20,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <StatusBadge status={job.status} />
              <span className="job-card__mode">{job.workMode}</span>
              {job.aiMatchScore !== null && job.aiMatchScore !== undefined && (
                <span className="status-badge status-badge--blue">
                  <Sparkles size={12} style={{ marginRight: 4 }} aria-hidden="true" />
                  {job.aiMatchScore}% AI Match
                </span>
              )}
            </div>
            <h1 style={{ fontSize: '1.7rem', marginBottom: 4 }}>{job.title}</h1>
            <div style={{ fontWeight: 700, color: 'var(--cn-royal-600)' }}>{job.company}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--secondary" onClick={handleSave}>
              <Bookmark size={16} aria-hidden="true" />
              <span>{isSaved(job.id) ? 'Saved' : 'Save Job'}</span>
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={applying || appliedLocal}
              onClick={handleApply}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{appliedLocal ? 'Applied' : applying ? 'Submitting...' : 'Apply Now'}</span>
            </button>
          </div>
        </div>

        <div className="job-card__meta" style={{ marginBottom: 0 }}>
          <span>
            <MapPin size={15} aria-hidden="true" />
            {job.location}
          </span>
          <span>
            <Briefcase size={15} aria-hidden="true" />
            {job.experience} • {job.employmentType}
          </span>
          {job.applicationDeadline && <span>Deadline: {job.applicationDeadline}</span>}
          <span style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}>{job.salary}</span>
        </div>

        <div>
          <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Role Overview</h2>
          <p style={{ color: 'var(--cn-slate-700)' }}>{job.description}</p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.1rem', marginBottom: 10 }}>Required Skills</h2>
          <div className="job-card__skills" style={{ marginBottom: 0 }}>
            {(job.skills || []).map((skill) => (
              <span key={skill} className="skill-pill">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {((job.responsibilities && job.responsibilities.length > 0) ||
          (job.requirements && job.requirements.length > 0)) && (
          <div className="two-col-grid">
            {job.responsibilities && job.responsibilities.length > 0 && (
              <div>
                <h2 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Responsibilities</h2>
                <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8, color: 'var(--cn-slate-700)' }}>
                  {job.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {job.requirements && job.requirements.length > 0 && (
              <div>
                <h2 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Requirements</h2>
                <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8, color: 'var(--cn-slate-700)' }}>
                  {job.requirements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </article>
    </div>
  );

  if (publicView) {
    return (
      <section className="section section--ice" style={{ minHeight: '72vh' }}>
        <div className="container">{body}</div>
      </section>
    );
  }

  return (
    <CandidateLayout pageTitle="Job Details" pageSubtitle="Review full role requirements and apply.">
      {body}
    </CandidateLayout>
  );
}
