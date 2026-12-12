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

export default function CandidateRegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    location: '',
    primarySkills: '',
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
      email: validateEmail(form.email),
      location: validateRequired(form.location, 'Location'),
      password: validatePassword(form.password, 8),
      confirmPassword:
        form.confirmPassword !== form.password ? 'Passwords do not match.' : '',
    };
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      const response = await authService.register('CANDIDATE', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        location: form.location.trim(),
        primarySkills: form.primarySkills,
        password: form.password,
      });
      setSession(response.token, response.user);
      showSuccess('Candidate account created successfully.');
      navigate(getDashboardPathForRole(response.user?.role || 'CANDIDATE'), { replace: true });
    } catch (error) {
      if (!error?.response) {
        setApiError('Unable to reach the authentication server. Verify the Spring Boot backend is running.');
      } else {
        setApiError(getApiErrorMessage(error, 'Registration failed.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormShell
      mode="register"
      role="CANDIDATE"
      title="Candidate Registration"
      subtitle="Create your candidate profile to discover AI-matched opportunities."
      asideTitle="Start Your CareerNova AI Journey"
      asidePoints={[
        'Upload your resume for instant AI analysis',
        'Benchmark your skills against live tech roles',
        'Track every job application in one workspace',
      ]}
      apiError={apiError}
    >
      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label className="form-label" htmlFor="cand-name">
            Full Name *
          </label>
          <input
            id="cand-name"
            className={`form-control${errors.fullName ? ' form-control--error' : ''}`}
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            placeholder="Aarav Sharma"
          />
          {errors.fullName && <span className="form-error">{errors.fullName}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="cand-email">
            Email Address *
          </label>
          <input
            id="cand-email"
            type="email"
            className={`form-control${errors.email ? ' form-control--error' : ''}`}
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="aarav@example.com"
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="cand-location">
            City / Location *
          </label>
          <input
            id="cand-location"
            className={`form-control${errors.location ? ' form-control--error' : ''}`}
            value={form.location}
            onChange={(e) => update('location', e.target.value)}
            placeholder="Hyderabad, IN"
          />
          {errors.location && <span className="form-error">{errors.location}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="cand-skills">
            Core Skills
          </label>
          <input
            id="cand-skills"
            className="form-control"
            value={form.primarySkills}
            onChange={(e) => update('primarySkills', e.target.value)}
            placeholder="Java 21, Spring Boot, React"
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="cand-pass">
            Password *
          </label>
          <input
            id="cand-pass"
            type="password"
            className={`form-control${errors.password ? ' form-control--error' : ''}`}
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            placeholder="Minimum 8 characters"
          />
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="cand-confirm">
            Confirm Password *
          </label>
          <input
            id="cand-confirm"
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
            {submitting ? 'Creating Account...' : 'Create Candidate Account'}
          </button>
          <p style={{ fontSize: '0.88rem', color: 'var(--cn-slate-600)' }}>
            Already have an account?{' '}
            <Link to="/candidate/login" style={{ color: 'var(--cn-royal-600)', fontWeight: 700 }}>
              Sign in here
            </Link>
          </p>
        </div>
      </form>
    </AuthFormShell>
  );
}
