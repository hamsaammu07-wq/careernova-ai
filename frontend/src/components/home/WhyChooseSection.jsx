import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import IconResolver from '../common/IconResolver';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { WHY_CHOOSE_ITEMS } from '../../data/sampleHomepageData';

export default function WhyChooseSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="section section--white">
      <div ref={ref} className={`container why-layout reveal${isVisible ? ' is-visible' : ''}`}>
        <div>
          <span className="section-eyebrow">Platform Advantage</span>
          <h2 className="section-title">Why Choose CareerNova AI</h2>
          <p className="section-subtitle">
            Built for serious engineers, analysts, designers, and verified employers who value
            signal over volume.
          </p>

          <div className="why-list">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div key={item.title} className="why-item">
                <span className="why-item__icon">
                  <IconResolver name={item.iconKey} size={20} />
                </span>
                <div>
                  <h3 className="why-item__title">{item.title}</h3>
                  <p className="why-item__desc">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="why-panel">
          <h3 className="why-panel__title">Built on Enterprise-Grade Architecture</h3>
          <p className="why-panel__desc">
            CareerNova AI separates clean candidate experiences from secure RESTful APIs powered by
            Java 21, Spring Boot, Spring Security, and MySQL 8.
          </p>

          <div className="why-panel__metrics">
            <div className="why-panel__metric">
              <div className="why-panel__metric-val">20 Tracks</div>
              <div className="why-panel__metric-label">Structured Career Domains</div>
            </div>
            <div className="why-panel__metric">
              <div className="why-panel__metric-val">JWT Auth</div>
              <div className="why-panel__metric-label">Role-Based Security Ready</div>
            </div>
            <div className="why-panel__metric">
              <div className="why-panel__metric-val">Skill-First</div>
              <div className="why-panel__metric-label">AI Alignment Focus</div>
            </div>
            <div className="why-panel__metric">
              <div className="why-panel__metric-val">Verified</div>
              <div className="why-panel__metric-label">Employer Onboarding Flow</div>
            </div>
          </div>

          <div style={{ marginTop: 26 }}>
            <Link to="/register" className="btn btn--primary">
              <span>Get Started Free</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
