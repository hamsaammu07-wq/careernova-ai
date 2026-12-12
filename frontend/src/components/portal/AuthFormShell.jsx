import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { ErrorBanner } from './StateFeedback';

export default function AuthFormShell({
  mode,
  role,
  title,
  subtitle,
  asideTitle,
  asidePoints,
  apiError,
  children,
}) {
  const loginTabs = [
    { label: 'Candidate', to: '/candidate/login', active: role === 'CANDIDATE' },
    { label: 'Recruiter', to: '/recruiter/login', active: role === 'RECRUITER' },
    { label: 'Admin', to: '/admin/login', active: role === 'ADMIN' },
  ];

  const registerTabs = [
    { label: 'Candidate', to: '/candidate/register', active: role === 'CANDIDATE' },
    { label: 'Recruiter', to: '/recruiter/register', active: role === 'RECRUITER' },
  ];

  const tabs = mode === 'login' ? loginTabs : registerTabs;

  return (
    <section className="auth-page">
      <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="auth-card">
          <aside className="auth-card__aside">
            <div>
              <div className="hero__badge" style={{ marginBottom: 18 }}>
                <Sparkles size={14} aria-hidden="true" />
                <span>CareerNova AI Portal</span>
              </div>
              <h2 style={{ color: '#ffffff', fontSize: '1.65rem', marginBottom: 10 }}>
                {asideTitle}
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '0.94rem', marginBottom: 22 }}>
                Your Skills. Your Future. Your Career.
              </p>

              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                {asidePoints.map((point) => (
                  <li
                    key={point}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem', color: '#e2e8f0' }}
                  >
                    <ShieldCheck size={17} color="#60a5fa" style={{ flexShrink: 0 }} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.14)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
              }}
            >
              <Lock size={17} color="#93c5fd" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                Protected by Spring Security, BCrypt password hashing, and stateless JWT
                role-based authorization.
              </div>
            </div>
          </aside>

          <div className="auth-card__body">
            <div>
              <div className="role-tabs" style={{ marginBottom: 16 }}>
                {tabs.map((tab) => (
                  <Link
                    key={tab.to}
                    to={tab.to}
                    className={`role-tab${tab.active ? ' role-tab--active' : ''}`}
                  >
                    {tab.label}
                  </Link>
                ))}
              </div>
              <h1 style={{ fontSize: '1.65rem', marginBottom: 6 }}>{title}</h1>
              <p style={{ color: 'var(--cn-slate-600)', fontSize: '0.93rem' }}>{subtitle}</p>
            </div>

            <ErrorBanner message={apiError} />

            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
