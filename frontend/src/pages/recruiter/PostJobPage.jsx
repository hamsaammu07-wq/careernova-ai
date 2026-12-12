import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import JobForm from '../../components/portal/JobForm';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { jobService } from '../../services/jobService';
import { useToast } from '../../context/ToastContext';

export default function PostJobPage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      await jobService.createJob(payload);
      showSuccess(`Published "${payload.title}" successfully.`);
      navigate('/recruiter/jobs');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to publish job opening.');
      setError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <RecruiterLayout
      pageTitle="Post New Job"
      pageSubtitle="Create a structured job opening with required skills, deadline, and salary range."
    >
      <ErrorBanner message={error} />

      <div className="panel-card">
        <JobForm
          submitLabel="Publish Job Opening"
          submitting={submitting}
          onSubmit={handleCreate}
          onCancel={() => navigate('/recruiter/jobs')}
        />
      </div>
    </RecruiterLayout>
  );
}
