import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Shield, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <section className="section section--ice" style={{ minHeight: '72vh' }}>
      <div className="container" style={{ display: 'grid', gap: 36 }}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <span className="section-eyebrow">About CareerNova AI</span>
          <h1 className="section-title">Your Skills. Your Future. Your Career.</h1>
          <p className="section-subtitle">
            CareerNova AI is an AI-powered job portal engineered with React, Vite, Java 21, Spring
            Boot, Spring Security, JWT, and MySQL 8 to make skill-first hiring transparent and fast.
          </p>
        </div>

        <div className="three-col-grid">
          <article className="panel-card" style={{ display: 'grid', gap: 14 }}>
            <div className="feature-card__icon">
              <Users size={22} aria-hidden="true" />
            </div>
            <h2 className="panel-card__title">Candidate Portal</h2>
            <p className="panel-card__subtitle">
              Manage your career profile, upload resumes, run AI skill gap diagnostics, and track
              applications end to end.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/candidate/dashboard" className="btn btn--primary btn--sm">
                <span>Candidate Dashboard</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/candidate/login" className="btn btn--secondary btn--sm">
                Login
              </Link>
            </div>
          </article>

          <article className="panel-card" style={{ display: 'grid', gap: 14 }}>
            <div className="feature-card__icon">
              <Building2 size={22} aria-hidden="true" />
            </div>
            <h2 className="panel-card__title">Recruiter Portal</h2>
            <p className="panel-card__subtitle">
              Publish job openings, maintain your company profile, evaluate matched applicants, and
              update hiring stages.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/recruiter/dashboard" className="btn btn--primary btn--sm">
                <span>Recruiter Dashboard</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/recruiter/login" className="btn btn--secondary btn--sm">
                Login
              </Link>
            </div>
          </article>

          <article className="panel-card" style={{ display: 'grid', gap: 14 }}>
            <div className="feature-card__icon">
              <Shield size={22} aria-hidden="true" />
            </div>
            <h2 className="panel-card__title">Admin Operations</h2>
            <p className="panel-card__subtitle">
              Verify recruiters and organizations, moderate listings, and monitor platform-wide
              growth analytics.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/admin/dashboard" className="btn btn--primary btn--sm">
                <span>Admin Dashboard</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/admin/login" className="btn btn--secondary btn--sm">
                Admin Login
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
