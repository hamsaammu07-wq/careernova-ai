import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthFormShell from './AuthFormShell';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import { hasFormErrors, validateEmail, validatePassword } from '../../utils/validators';

export default function LoginFormCard({
  role,
  title,
  subtitle,
  asideTitle,
  asidePoints,
  registerPath,
  registerLabel,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { isAuthenticated, user, setSession } = useAuth();
  const { showSuccess } = useToast();

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');

    const nextErrors = {
      email: validateEmail(email),
      password: validatePassword(password, 6),
    };
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await authService.login(role, { email: email.trim(), password });
      setSession(response.token, response.user);
      showSuccess(`Signed in as ${response.user?.fullName || email}`);
      navigate(getDashboardPathForRole(response.user?.role || role), { replace: true });
    } catch (error) {
      if (!error?.response) {
        setApiError('Unable to reach the authentication server. Verify the Spring Boot backend is running.');
      } else {
        setApiError(getApiErrorMessage(error, 'Invalid email or password.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormShell
      mode="login"
      role={role}
      title={title}
      subtitle={subtitle}
      asideTitle={asideTitle}
      asidePoints={asidePoints}
      apiError={apiError}
    >
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }} noValidate>
        <div className="form-field">
          <label className="form-label" htmlFor={`${role}-login-email`}>
            Email Address
          </label>
          <input
            id={`${role}-login-email`}
            type="email"
            className={`form-control${errors.email ? ' form-control--error' : ''}`}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
            placeholder="you@example.com"
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor={`${role}-login-password`}>
            Password
          </label>
          <input
            id={`${role}-login-password`}
            type="password"
            className={`form-control${errors.password ? ' form-control--error' : ''}`}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            }}
            placeholder="Enter your password"
          />
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Signing In...' : `Sign In as ${role.charAt(0) + role.slice(1).toLowerCase()}`}
        </button>

        {registerPath && (
          <p style={{ fontSize: '0.88rem', color: 'var(--cn-slate-600)' }}>
            New to CareerNova AI?{' '}
            <Link to={registerPath} style={{ color: 'var(--cn-royal-600)', fontWeight: 700 }}>
              {registerLabel}
            </Link>
          </p>
        )}
      </form>
    </AuthFormShell>
  );
}
