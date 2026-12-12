import { useEffect, useState } from 'react';
import CandidateLayout from '../../layouts/CandidateLayout';
import { ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';
import { useToast } from '../../context/ToastContext';
import { hasFormErrors, validateRequired, validateUrl } from '../../utils/validators';

export default function CandidateProfilePage() {
  const [form, setForm] = useState(null);
  const [skillsInput, setSkillsInput] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setApiError('');
    candidateService
      .getProfile()
      .then((profile) => {
        if (!active) return;
        setForm({
          fullName: profile.fullName || '',
          email: profile.email || '',
          phone: profile.phone || '',
          location: profile.location || '',
          headline: profile.headline || '',
          experienceYears: profile.experienceYears ?? 0,
          expectedSalary: profile.expectedSalary || '',
          preferredWorkMode: profile.preferredWorkMode || 'Hybrid',
          portfolioUrl: profile.portfolioUrl || '',
          linkedinUrl: profile.linkedinUrl || '',
          summary: profile.summary || '',
        });
        setSkillsInput((profile.skills || []).join(', '));
      })
      .catch((err) => {
        if (!active) return;
        setApiError(getApiErrorMessage(err, 'Unable to load candidate profile.'));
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
      location: validateRequired(form.location, 'Location'),
      portfolioUrl: validateUrl(form.portfolioUrl, 'Portfolio URL'),
      linkedinUrl: validateUrl(form.linkedinUrl, 'LinkedIn URL'),
    };
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) return;

    const payload = {
      ...form,
      skills: skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    setSaving(true);
    setApiError('');
    try {
      const updated = await candidateService.updateProfile(payload);
      setSkillsInput((updated.skills || []).join(', '));
      showSuccess('Candidate profile updated.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to update candidate profile.');
      setApiError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <CandidateLayout
      pageTitle="Candidate Profile"
      pageSubtitle="Keep your technical stack, contact details, and career summary up to date."
    >
      <ErrorBanner message={apiError} />

      <div className="panel-card">
        {loading || !form ? (
          <LoadingState message="Loading candidate profile..." />
        ) : (
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="cp-name">
                Full Name *
              </label>
              <input
                id="cp-name"
                className={`form-control${errors.fullName ? ' form-control--error' : ''}`}
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
              />
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cp-email">
                Email Address
              </label>
              <input id="cp-email" type="email" className="form-control" value={form.email} disabled />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cp-phone">
                Phone Number
              </label>
              <input
                id="cp-phone"
                className="form-control"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cp-location">
                Location *
              </label>
              <input
                id="cp-location"
                className={`form-control${errors.location ? ' form-control--error' : ''}`}
                value={form.location}
                onChange={(e) => update('location', e.target.value)}
              />
              {errors.location && <span className="form-error">{errors.location}</span>}
            </div>

            <div className="form-field form-grid--full">
              <label className="form-label" htmlFor="cp-headline">
                Professional Headline
              </label>
              <input
                id="cp-headline"
                className="form-control"
                value={form.headline}
                onChange={(e) => update('headline', e.target.value)}
                placeholder="e.g. Java 21 & Full Stack Software Engineer"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cp-exp">
                Years of Experience
              </label>
              <input
                id="cp-exp"
                type="number"
                min="0"
                className="form-control"
                value={form.experienceYears}
                onChange={(e) => update('experienceYears', Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cp-mode">
                Preferred Work Mode
              </label>
              <select
                id="cp-mode"
                className="form-control"
                value={form.preferredWorkMode}
                onChange={(e) => update('preferredWorkMode', e.target.value)}
              >
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cp-portfolio">
                GitHub / Portfolio URL
              </label>
              <input
                id="cp-portfolio"
                className={`form-control${errors.portfolioUrl ? ' form-control--error' : ''}`}
                value={form.portfolioUrl}
                onChange={(e) => update('portfolioUrl', e.target.value)}
              />
              {errors.portfolioUrl && <span className="form-error">{errors.portfolioUrl}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cp-linkedin">
                LinkedIn URL
              </label>
              <input
                id="cp-linkedin"
                className={`form-control${errors.linkedinUrl ? ' form-control--error' : ''}`}
                value={form.linkedinUrl}
                onChange={(e) => update('linkedinUrl', e.target.value)}
              />
              {errors.linkedinUrl && <span className="form-error">{errors.linkedinUrl}</span>}
            </div>

            <div className="form-field form-grid--full">
              <label className="form-label" htmlFor="cp-skills">
                Technical & Domain Skills (comma-separated)
              </label>
              <input
                id="cp-skills"
                className="form-control"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
              />
            </div>

            <div className="form-field form-grid--full">
              <label className="form-label" htmlFor="cp-summary">
                Career Summary
              </label>
              <textarea
                id="cp-summary"
                rows={4}
                className="form-control"
                value={form.summary}
                onChange={(e) => update('summary', e.target.value)}
              />
            </div>

            <div className="form-actions form-grid--full">
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </CandidateLayout>
  );
}
