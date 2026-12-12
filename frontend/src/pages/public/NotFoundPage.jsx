import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <section className="placeholder-page">
      <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="placeholder-card">
          <div className="section-eyebrow">404 • Page Not Found</div>
          <h1 className="placeholder-card__title">We couldn’t find that page</h1>
          <p className="placeholder-card__desc">
            The route you requested does not exist. Return to the CareerNova AI homepage or browse
            open roles.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn--primary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Go to Homepage</span>
            </Link>
            <Link to="/jobs" className="btn btn--secondary">
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
