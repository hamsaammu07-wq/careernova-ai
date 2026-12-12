import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Mail, MapPin, Sparkles } from 'lucide-react';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import StatusBadge from '../../components/portal/StatusBadge';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';

export default function CandidateDetailsPage() {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    recruiterService
      .getCandidateById(id)
      .then((data) => {
        if (!active) return;
        setCandidate(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load candidate details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleStageUpdate = async (nextStatus) => {
    if (!candidate) return;
    try {
      await recruiterService.updateApplicationStatus(candidate.applicationId, nextStatus);
      setCandidate((prev) => ({ ...prev, status: nextStatus }));
      showSuccess(`Candidate stage updated to ${nextStatus}.`);
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to update application stage.'));
    }
  };

  return (
    <RecruiterLayout
      pageTitle="Candidate Details"
      pageSubtitle="Inspect candidate qualifications, resume summary, and hiring stage."
    >
      <ErrorBanner message={error} />

      <div>
        <Link to="/recruiter/applicants" className="btn btn--secondary btn--sm">
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to Applicants</span>
        </Link>
      </div>

      {loading ? (
        <LoadingState message="Loading candidate details..." />
      ) : !candidate ? (
        <EmptyState
          title="Candidate record not found"
          description="This candidate is not in your applicant pipeline."
        />
      ) : (
        <article className="panel-card" style={{ display: 'grid', gap: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <StatusBadge status={candidate.status} />
                <span className="status-badge status-badge--blue">
                  <Sparkles size={12} style={{ marginRight: 4 }} aria-hidden="true" />
                  {candidate.aiMatchScore}% AI Match
                </span>
              </div>
              <h1 style={{ fontSize: '1.55rem', marginBottom: 4 }}>{candidate.name}</h1>
              <div style={{ color: 'var(--cn-royal-600)', fontWeight: 600 }}>
                Applied for: {candidate.appliedJobTitle}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => handleStageUpdate('UNDER_REVIEW')}
              >
                Under Review
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => handleStageUpdate('SHORTLISTED')}
              >
                Shortlist
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => handleStageUpdate('SELECTED')}
              >
                Select Candidate
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => handleStageUpdate('REJECTED')}
              >
                Reject
              </button>
            </div>
          </div>

          <div className="job-card__meta" style={{ marginBottom: 0 }}>
            <span>
              <Mail size={14} aria-hidden="true" />
              {candidate.email}
            </span>
            <span>
              <MapPin size={14} aria-hidden="true" />
              {candidate.location}
            </span>
            <span>Experience: {candidate.experience}</span>
          </div>

          {candidate.summary && (
            <div>
              <h2 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Summary</h2>
              <p style={{ color: 'var(--cn-slate-700)' }}>{candidate.summary}</p>
            </div>
          )}

          <div>
            <h2 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Skills</h2>
            <div className="job-card__skills" style={{ marginBottom: 0 }}>
              {(candidate.skills || []).map((skill) => (
                <span key={skill} className="skill-pill">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {candidate.resumeFile && (
            <div
              style={{
                padding: 15,
                borderRadius: 10,
                backgroundColor: 'var(--cn-slate-50)',
                border: '1px solid var(--cn-slate-200)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <FileText size={18} color="#2563eb" aria-hidden="true" />
              <span style={{ fontWeight: 600 }}>Resume Attachment: {candidate.resumeFile}</span>
            </div>
          )}
        </article>
      )}
    </RecruiterLayout>
  );
}
