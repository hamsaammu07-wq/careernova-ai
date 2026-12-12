import IconResolver from '../common/IconResolver';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { AI_FEATURES } from '../../data/sampleHomepageData';

export default function AiFeaturesSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section id="ai-features" className="section section--ice">
      <div ref={ref} className={`container reveal${isVisible ? ' is-visible' : ''}`}>
        <div className="section-header section-header--center">
          <span className="section-eyebrow">AI Career Intelligence</span>
          <h2 className="section-title">AI-Powered Career Features</h2>
          <p className="section-subtitle">
            Purpose-built capabilities designed to evaluate real technical skills, guide career
            progression, and elevate hiring precision.
          </p>
        </div>

        <div className="features-grid">
          {AI_FEATURES.map((feature) => (
            <article key={feature.title} className="feature-card">
              <div className="feature-card__icon">
                <IconResolver name={feature.iconKey} size={24} />
              </div>
              <h3 className="feature-card__title">{feature.title}</h3>
              <p className="feature-card__desc">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
