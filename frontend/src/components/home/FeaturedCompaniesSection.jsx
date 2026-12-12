import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { FEATURED_COMPANIES } from '../../data/sampleHomepageData';

export default function FeaturedCompaniesSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="section section--white">
      <div ref={ref} className={`container reveal${isVisible ? ' is-visible' : ''}`}>
        <div className="section-header-row">
          <div className="section-header">
            <span className="section-eyebrow">Featured Companies</span>
            <h2 className="section-title">Organizations Hiring Top Talent</h2>
            <p className="section-subtitle">
              Sample enterprise and technology teams structured for verified hiring workflows on
              CareerNova AI.
            </p>
          </div>
          <Link to="/companies" className="btn btn--secondary">
            <span>View All Companies</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="companies-grid">
          {FEATURED_COMPANIES.map((company) => (
            <article key={company.id} className="company-card">
              <div>
                <div className="company-card__top">
                  <div className="company-card__logo" aria-hidden="true">
                    {company.initials}
                  </div>
                  <div>
                    <h3 className="company-card__name">{company.name}</h3>
                    <div className="company-card__industry">{company.industry}</div>
                  </div>
                </div>
                <p className="company-card__desc">{company.description}</p>
              </div>

              <div className="company-card__footer">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <MapPin size={14} aria-hidden="true" />
                  {company.location}
                </span>
                <Link to="/companies" className="company-card__roles-pill">
                  {company.openRoles} Sample Roles
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
