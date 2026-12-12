import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthFormShell from '../../components/portal/AuthFormShell';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import {
  hasFormErrors,
  validateEmail,
  validatePassword,
  validateRequired,
} from '../../utils/validators';

export default function RecruiterRegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    workEmail: '',
    companyName: '',
    designation: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { isAuthenticated, user, setSession } = useAuth();
  const { showSuccess } = useToast();

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');

    const nextErrors = {
      fullName: validateRequired(form.fullName, 'Full name'),
      workEmail: validateEmail(form.workEmail),
      companyName: validateRequired(form.companyName, 'Company name'),
      designation: validateRequired(form.designation, 'Designation'),
      password: validatePassword(form.password, 8),
      confirmPassword:
        form.confirmPassword !== form.password ? 'Passwords do not match.' : '',
    };
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      const response = await authService.register('RECRUITER', {
        fullName: form.fullName.trim(),
        email: form.workEmail.trim(),
        companyName: form.companyName.trim(),
        designation: form.designation.trim(),
        password: form.password,
      });
      setSession(response.token, response.user);
      showSuccess('Recruiter account registered.');
      navigate(getDashboardPathForRole(response.user?.role || 'RECRUITER'), { replace: true });
    } catch (error) {
      if (!error?.response) {
        setApiError('Unable to reach the authentication server. Verify the Spring Boot backend is running.');
      } else {
        setApiError(getApiErrorMessage(error, 'Recruiter registration failed.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormShell
      mode="register"
      role="RECRUITER"
      title="Recruiter Registration"
      subtitle="Onboard your hiring team to publish jobs and evaluate matched applicants."
      asideTitle="Recruit Top Engineering Talent"
      asidePoints={[
        'Manage your verified company profile & open requisitions',
        'Screen applicants with AI compatibility scoring',
        'Collaborate across shortlist, interview, and offer stages',
      ]}
      apiError={apiError}
    >
      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label className="form-label" htmlFor="rec-name">
            Full Name *
          </label>
          <input
            id="rec-name"
            className={`form-control${errors.fullName ? ' form-control--error' : ''}`}
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            placeholder="Priya Menon"
          />
          {errors.fullName && <span className="form-error">{errors.fullName}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="rec-email">
            Work Email *
          </label>
          <input
            id="rec-email"
            type="email"
            className={`form-control${errors.workEmail ? ' form-control--error' : ''}`}
            value={form.workEmail}
            onChange={(e) => update('workEmail', e.target.value)}
            placeholder="priya@company.com"
          />
          {errors.workEmail && <span className="form-error">{errors.workEmail}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="rec-company">
            Company Name *
          </label>
          <input
            id="rec-company"
            className={`form-control${errors.companyName ? ' form-control--error' : ''}`}
            value={form.companyName}
            onChange={(e) => update('companyName', e.target.value)}
            placeholder="FinPulse Technologies"
          />
          {errors.companyName && <span className="form-error">{errors.companyName}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="rec-designation">
            Designation *
          </label>
          <input
            id="rec-designation"
            className={`form-control${errors.designation ? ' form-control--error' : ''}`}
            value={form.designation}
            onChange={(e) => update('designation', e.target.value)}
            placeholder="Lead Technical Recruiter"
          />
          {errors.designation && <span className="form-error">{errors.designation}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="rec-pass">
            Password *
          </label>
          <input
            id="rec-pass"
            type="password"
            className={`form-control${errors.password ? ' form-control--error' : ''}`}
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            placeholder="Minimum 8 characters"
          />
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="rec-confirm">
            Confirm Password *
          </label>
          <input
            id="rec-confirm"
            type="password"
            className={`form-control${errors.confirmPassword ? ' form-control--error' : ''}`}
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            placeholder="Re-enter password"
          />
          {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
        </div>

        <div className="form-grid--full" style={{ display: 'grid', gap: 12 }}>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Register Recruiter Account'}
          </button>
          <p style={{ fontSize: '0.88rem', color: 'var(--cn-slate-600)' }}>
            Already registered?{' '}
            <Link to="/recruiter/login" style={{ color: 'var(--cn-royal-600)', fontWeight: 700 }}>
              Recruiter Sign In
            </Link>
          </p>
        </div>
      </form>
    </AuthFormShell>
  );
}
