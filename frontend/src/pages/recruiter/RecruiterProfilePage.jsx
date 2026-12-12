import { useEffect, useState } from 'react';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import { ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';
import { hasFormErrors, validateRequired, validateUrl } from '../../utils/validators';

export default function RecruiterProfilePage() {
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setApiError('');
    recruiterService
      .getProfile()
      .then((profile) => {
        if (!active) return;
        setForm({
          fullName: profile.fullName || '',
          email: profile.email || '',
          designation: profile.designation || '',
          department: profile.department || '',
          phone: profile.phone || '',
          linkedinUrl: profile.linkedinUrl || '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setApiError(getApiErrorMessage(err, 'Unable to load recruiter profile.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {
      fullName: validateRequired(form.fullName, 'Full name'),
      designation: validateRequired(form.designation, 'Designation'),
      linkedinUrl: validateUrl(form.linkedinUrl, 'LinkedIn URL'),
    };
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) return;

    setSaving(true);
    setApiError('');
    try {
      await recruiterService.updateProfile(form);
      showSuccess('Recruiter profile saved.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to save recruiter profile.');
      setApiError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <RecruiterLayout
      pageTitle="Recruiter Profile"
      pageSubtitle="Manage your talent acquisition contact details and role."
    >
      <ErrorBanner message={apiError} />

      <div className="panel-card">
        {loading || !form ? (
          <LoadingState message="Loading recruiter profile..." />
        ) : (
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="rp-name">
                Full Name *
              </label>
              <input
                id="rp-name"
                className={`form-control${errors.fullName ? ' form-control--error' : ''}`}
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
              />
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="rp-email">
                Work Email
              </label>
              <input id="rp-email" type="email" className="form-control" value={form.email} disabled />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="rp-desig">
                Designation *
              </label>
              <input
                id="rp-desig"
                className={`form-control${errors.designation ? ' form-control--error' : ''}`}
                value={form.designation}
                onChange={(e) => update('designation', e.target.value)}
              />
              {errors.designation && <span className="form-error">{errors.designation}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="rp-phone">
                Phone Number
              </label>
              <input
                id="rp-phone"
                className="form-control"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="rp-dept">
                Department
              </label>
              <input
                id="rp-dept"
                className="form-control"
                value={form.department}
                onChange={(e) => update('department', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="rp-linkedin">
                LinkedIn Profile URL
              </label>
              <input
                id="rp-linkedin"
                className={`form-control${errors.linkedinUrl ? ' form-control--error' : ''}`}
                value={form.linkedinUrl}
                onChange={(e) => update('linkedinUrl', e.target.value)}
              />
              {errors.linkedinUrl && <span className="form-error">{errors.linkedinUrl}</span>}
            </div>

            <div className="form-actions form-grid--full">
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Recruiter Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </RecruiterLayout>
  );
}
