import { useEffect, useState } from 'react';
import CandidateLayout from '../../layouts/CandidateLayout';
import StatusBadge from '../../components/portal/StatusBadge';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';

export default function ApplicationTrackingPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    candidateService
      .getApplications()
      .then((list) => {
        if (!active) return;
        setApplications(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load application tracking data.'));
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
      pageTitle="Application Tracking"
      pageSubtitle="Follow stage-by-stage hiring milestones for each application."
    >
      <ErrorBanner message={error} />

      {loading ? (
        <LoadingState message="Loading application timelines..." />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications to track"
          description="Submit an application to view live stage updates here."
        />
      ) : (
        <div className="two-col-grid">
          {applications.map((app) => (
            <article key={app.id} className="panel-card" style={{ display: 'grid', gap: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <h2 className="panel-card__title">{app.jobTitle}</h2>
                  <p className="panel-card__subtitle">
                    {app.company} • Applied{' '}
                    {app.appliedDate ? String(app.appliedDate).slice(0, 10) : 'Recently'}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>

              <div className="timeline">
                {(app.timeline || []).map((step, index) => (
                  <div key={`${app.id}-${step.stage}-${index}`} className="timeline-item">
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--cn-navy-900)' }}>
                      {step.stage}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--cn-royal-600)', fontWeight: 600 }}>
                      {step.timestamp ? String(step.timestamp).slice(0, 10) : ''}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--cn-slate-600)', marginTop: 2 }}>
                      {step.note}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </CandidateLayout>
  );
}
