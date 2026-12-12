import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import JobForm from '../../components/portal/JobForm';
import { ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { jobService } from '../../services/jobService';
import { useToast } from '../../context/ToastContext';

export default function EditJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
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
        setError(getApiErrorMessage(err, 'Unable to load job details for editing.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSaving(true);
    setError('');
    try {
      await jobService.updateJob(id, payload);
      showSuccess(`Updated "${payload.title}".`);
      navigate('/recruiter/jobs');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to update job.');
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <RecruiterLayout
      pageTitle="Edit Job"
      pageSubtitle="Update role details, required skills, deadline, or salary range."
    >
      <ErrorBanner message={error} />

      <div className="panel-card">
        {loading || !job ? (
          <LoadingState message="Loading job details..." />
        ) : (
          <JobForm
            initialValues={job}
            submitLabel="Save Job Updates"
            submitting={saving}
            onSubmit={handleUpdate}
            onCancel={() => navigate('/recruiter/jobs')}
          />
        )}
      </div>
    </RecruiterLayout>
  );
}
