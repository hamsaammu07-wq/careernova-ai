import IconResolver from '../common/IconResolver';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { HOW_IT_WORKS_STEPS } from '../../data/sampleHomepageData';

export default function HowItWorksSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section id="how-it-works" className="section section--white">
      <div ref={ref} className={`container reveal${isVisible ? ' is-visible' : ''}`}>
        <div className="section-header section-header--center">
          <span className="section-eyebrow">Workflow</span>
          <h2 className="section-title">How CareerNova AI Works</h2>
          <p className="section-subtitle">
            From building a structured skill profile to tracking employer responses, every step is
            designed for clarity and speed.
          </p>
        </div>

        <div className="steps-grid">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <article key={item.step} className="step-card">
              <div className="step-card__num">{item.step}</div>
              <div className="step-card__icon">
                <IconResolver name={item.iconKey} size={23} />
              </div>
              <h3 className="step-card__title">{item.title}</h3>
              <p className="step-card__desc">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
