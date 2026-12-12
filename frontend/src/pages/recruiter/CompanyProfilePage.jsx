import { useEffect, useState } from 'react';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';
import { hasFormErrors, validateRequired, validateUrl } from '../../utils/validators';

export default function CompanyProfilePage() {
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
      .getCompanyProfile()
      .then((company) => {
        if (!active) return;
        setForm({
          name: company.name || '',
          industry: company.industry || '',
          location: company.location || '',
          companySize: company.companySize || '',
          website: company.website || '',
          description: company.description || '',
          status: company.status || 'PENDING',
        });
      })
      .catch((err) => {
        if (!active) return;
        setApiError(getApiErrorMessage(err, 'Unable to load company profile.'));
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
      name: validateRequired(form.name, 'Company name'),
      industry: validateRequired(form.industry, 'Industry'),
      location: validateRequired(form.location, 'Headquarters location'),
      website: validateUrl(form.website, 'Website URL'),
      description: validateRequired(form.description, 'Company description'),
    };
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) return;

    setSaving(true);
    setApiError('');
    try {
      await recruiterService.updateCompanyProfile(form);
      showSuccess('Company profile updated.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to update company profile.');
      setApiError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <RecruiterLayout
      pageTitle="Company Profile"
      pageSubtitle="Maintain your organization details shown to candidates."
    >
      <ErrorBanner message={apiError} />

      <div className="panel-card">
        {loading || !form ? (
          <LoadingState message="Loading company profile..." />
        ) : (
          <div style={{ display: 'grid', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <h2 className="panel-card__title">{form.name}</h2>
              <StatusBadge status={form.status} />
            </div>

            <form className="form-grid" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="comp-name">
                  Company Name *
                </label>
                <input
                  id="comp-name"
                  className={`form-control${errors.name ? ' form-control--error' : ''}`}
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="comp-ind">
                  Industry *
                </label>
                <input
                  id="comp-ind"
                  className={`form-control${errors.industry ? ' form-control--error' : ''}`}
                  value={form.industry}
                  onChange={(e) => update('industry', e.target.value)}
                />
                {errors.industry && <span className="form-error">{errors.industry}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="comp-loc">
                  Headquarters *
                </label>
                <input
                  id="comp-loc"
                  className={`form-control${errors.location ? ' form-control--error' : ''}`}
                  value={form.location}
                  onChange={(e) => update('location', e.target.value)}
                />
                {errors.location && <span className="form-error">{errors.location}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="comp-size">
                  Company Size
                </label>
                <input
                  id="comp-size"
                  className="form-control"
                  value={form.companySize}
                  onChange={(e) => update('companySize', e.target.value)}
                />
              </div>

              <div className="form-field form-grid--full">
                <label className="form-label" htmlFor="comp-web">
                  Company Website
                </label>
                <input
                  id="comp-web"
                  className={`form-control${errors.website ? ' form-control--error' : ''}`}
                  value={form.website}
                  onChange={(e) => update('website', e.target.value)}
                />
                {errors.website && <span className="form-error">{errors.website}</span>}
              </div>

              <div className="form-field form-grid--full">
                <label className="form-label" htmlFor="comp-desc">
                  About Organization *
                </label>
                <textarea
                  id="comp-desc"
                  rows={4}
                  className={`form-control${errors.description ? ' form-control--error' : ''}`}
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                />
                {errors.description && <span className="form-error">{errors.description}</span>}
              </div>

              <div className="form-actions form-grid--full">
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Update Company Profile'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </RecruiterLayout>
  );
}
