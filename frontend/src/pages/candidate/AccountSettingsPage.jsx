import { useEffect, useState } from 'react';
import CandidateLayout from '../../layouts/CandidateLayout';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';
import { useToast } from '../../context/ToastContext';
import { hasFormErrors, validatePassword } from '../../utils/validators';

export default function AccountSettingsPage() {
  const [preferences, setPreferences] = useState({
    jobAlertsEnabled: true,
    recruiterVisible: true,
    aiDigestEnabled: true,
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    candidateService
      .getProfile()
      .then((profile) => {
        if (!active) return;
        setPreferences({
          recruiterVisible: Boolean(profile.recruiterVisible),
          jobAlertsEnabled: Boolean(profile.jobAlertsEnabled),
          aiDigestEnabled: Boolean(profile.aiDigestEnabled),
        });
      })
      .catch(() => {
        // Ignored; defaults remain
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSavePrefs = async (event) => {
    event.preventDefault();
    setApiError('');
    try {
      await candidateService.updatePreferences(preferences);
      showSuccess('Notification and visibility preferences saved.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to update preferences.');
      setApiError(msg);
      showError(msg);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    const nextErrors = {
      currentPassword: passwordForm.currentPassword ? '' : 'Current password is required.',
      newPassword: validatePassword(passwordForm.newPassword, 8),
      confirmPassword:
        passwordForm.confirmPassword !== passwordForm.newPassword
          ? 'Passwords do not match.'
          : '',
    };
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) return;

    try {
      await candidateService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showSuccess('Password updated successfully.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to update password.');
      setApiError(msg);
      showError(msg);
    }
  };

  return (
    <CandidateLayout
      pageTitle="Account Settings"
      pageSubtitle="Control recruiter visibility, email alerts, and account security."
    >
      <ErrorBanner message={apiError} />

      <div className="two-col-grid">
        <section className="panel-card" style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
          <div>
            <h2 className="panel-card__title">Privacy & Alert Preferences</h2>
            <p className="panel-card__subtitle">Manage how recruiters and AI updates reach you</p>
          </div>

          <form onSubmit={handleSavePrefs} style={{ display: 'grid', gap: 14 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={preferences.recruiterVisible}
                onChange={(e) =>
                  setPreferences((prev) => ({ ...prev, recruiterVisible: e.target.checked }))
                }
              />
              <span>Allow verified recruiters to discover my profile</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={preferences.jobAlertsEnabled}
                onChange={(e) =>
                  setPreferences((prev) => ({ ...prev, jobAlertsEnabled: e.target.checked }))
                }
              />
              <span>Notify me on interview and application status changes</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={preferences.aiDigestEnabled}
                onChange={(e) =>
                  setPreferences((prev) => ({ ...prev, aiDigestEnabled: e.target.checked }))
                }
              />
              <span>Receive weekly AI skill-match job digest</span>
            </label>

            <div>
              <button type="submit" className="btn btn--primary">
                Save Preferences
              </button>
            </div>
          </form>
        </section>

        <section className="panel-card" style={{ display: 'grid', gap: 18 }}>
          <div>
            <h2 className="panel-card__title">Change Password</h2>
            <p className="panel-card__subtitle">Keep your CareerNova AI credentials secure</p>
          </div>

          <form onSubmit={handlePasswordSubmit} style={{ display: 'grid', gap: 14 }} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="set-cur-pass">
                Current Password
              </label>
              <input
                id="set-cur-pass"
                type="password"
                className={`form-control${errors.currentPassword ? ' form-control--error' : ''}`}
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
              />
              {errors.currentPassword && (
                <span className="form-error">{errors.currentPassword}</span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-new-pass">
                New Password
              </label>
              <input
                id="set-new-pass"
                type="password"
                className={`form-control${errors.newPassword ? ' form-control--error' : ''}`}
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                }
              />
              {errors.newPassword && <span className="form-error">{errors.newPassword}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-conf-pass">
                Confirm New Password
              </label>
              <input
                id="set-conf-pass"
                type="password"
                className={`form-control${errors.confirmPassword ? ' form-control--error' : ''}`}
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
              />
              {errors.confirmPassword && (
                <span className="form-error">{errors.confirmPassword}</span>
              )}
            </div>

            <div>
              <button type="submit" className="btn btn--secondary">
                Update Password
              </button>
            </div>
          </form>
        </section>
      </div>
    </CandidateLayout>
  );
}
