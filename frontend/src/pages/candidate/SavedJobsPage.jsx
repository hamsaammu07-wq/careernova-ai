import { Link } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';
import CandidateLayout from '../../layouts/CandidateLayout';
import { EmptyState, LoadingState } from '../../components/portal/StateFeedback';
import { useSavedJobs } from '../../hooks/useSavedJobs';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../services/apiClient';

export default function SavedJobsPage() {
  const { savedJobs, loading, toggleSavedJob } = useSavedJobs();
  const { showInfo, showError } = useToast();

  const handleRemove = async (job) => {
    try {
      await toggleSavedJob(job.id);
      showInfo(`Removed "${job.title}" from saved jobs.`);
    } catch (err) {
      showError(getApiErrorMessage(err, 'Unable to remove saved job.'));
    }
  };

  return (
    <CandidateLayout
      pageTitle="Saved Jobs"
      pageSubtitle="Review roles you bookmarked for later application."
    >
      <div className="panel-card">
        <div className="panel-card__header">
          <div>
            <h2 className="panel-card__title">Bookmarked Roles ({savedJobs.length})</h2>
            <p className="panel-card__subtitle">Quickly compare or apply to saved openings</p>
          </div>
          <Link to="/candidate/jobs" className="btn btn--secondary btn--sm">
            Browse More Jobs
          </Link>
        </div>

        {loading ? (
          <LoadingState message="Loading saved jobs..." />
        ) : savedJobs.length === 0 ? (
          <EmptyState
            title="No saved jobs yet"
            description="Bookmark roles while browsing jobs so you can revisit and apply anytime."
            action={
              <Link to="/candidate/jobs" className="btn btn--primary btn--sm">
                Explore Open Jobs
              </Link>
            }
          />
        ) : (
          <div className="jobs-grid">
            {savedJobs.map((job) => (
              <article key={job.id} className="job-card">
                <div>
                  <div className="job-card__header">
                    <div>
                      <h3 className="job-card__title">{job.title}</h3>
                      <div className="job-card__company">{job.company}</div>
                    </div>
                    <span className="job-card__mode">{job.workMode}</span>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--cn-slate-600)', marginBottom: 14 }}>
                    {job.location} • {job.salary}
                  </p>
                </div>

                <div className="job-card__footer">
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => handleRemove(job)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                  <Link to={`/candidate/jobs/${job.id}`} className="job-card__link">
                    <span>View Role</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </CandidateLayout>
  );
}
