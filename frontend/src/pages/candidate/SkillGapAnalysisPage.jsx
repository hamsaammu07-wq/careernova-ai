import { useEffect, useState } from 'react';
import CandidateLayout from '../../layouts/CandidateLayout';
import StatusBadge from '../../components/portal/StatusBadge';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';

export default function SkillGapAnalysisPage() {
  const [gaps, setGaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    candidateService
      .getSkillGapAnalysis()
      .then((list) => {
        if (!active) return;
        setGaps(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to compute skill gap analysis.'));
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
      pageTitle="Skill Gap Analysis"
      pageSubtitle="Compare your current stack against active job requirements in the database."
    >
      <ErrorBanner message={error} />

      {loading ? (
        <LoadingState message="Evaluating target role skill gaps..." />
      ) : gaps.length === 0 ? (
        <EmptyState
          title="No active jobs to benchmark against"
          description="Skill gap analysis compares your skills with active job postings once jobs are published."
        />
      ) : (
        <div style={{ display: 'grid', gap: 22 }}>
          {gaps.map((track) => (
            <article key={track.targetRole} className="panel-card" style={{ display: 'grid', gap: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 className="panel-card__title">{track.targetRole}</h2>
                  <p className="panel-card__subtitle">Role readiness benchmark</p>
                </div>
                <span className="status-badge status-badge--blue">{track.readiness}% Ready</span>
              </div>

              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${track.readiness}%` }} />
              </div>

              <div>
                <h3 style={{ fontSize: '0.95rem', marginBottom: 8 }}>Matched Skills</h3>
                <div className="job-card__skills" style={{ marginBottom: 0 }}>
                  {(track.matchedSkills || []).map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '0.95rem', marginBottom: 10 }}>Recommended Focus Areas</h3>
                {(track.missingSkills || []).length === 0 ? (
                  <p style={{ color: 'var(--cn-emerald-600)', fontWeight: 600 }}>
                    You match all required skills across active {track.targetRole} postings.
                  </p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Skill Gap</th>
                          <th>Priority</th>
                          <th>Recommended Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {track.missingSkills.map((gap) => (
                          <tr key={gap.skill}>
                            <td style={{ fontWeight: 700 }}>{gap.skill}</td>
                            <td>
                              <StatusBadge
                                status={gap.priority === 'High' ? 'PENDING' : 'UNDER_REVIEW'}
                              />
                            </td>
                            <td>{gap.recommendation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </CandidateLayout>
  );
}
