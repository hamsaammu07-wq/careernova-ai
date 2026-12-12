import { Quote } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { TESTIMONIALS } from '../../data/sampleHomepageData';

export default function TestimonialsSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="section section--ice">
      <div ref={ref} className={`container reveal${isVisible ? ' is-visible' : ''}`}>
        <div className="section-header section-header--center">
          <span className="section-eyebrow">Community Voices</span>
          <h2 className="section-title">Trusted by Ambitious Professionals</h2>
          <p className="section-subtitle">
            Illustrative feedback stories showcasing how candidates and hiring managers use
            skill-aligned matching.
          </p>
        </div>

        <div className="testimonials-grid">
          {TESTIMONIALS.map((item) => (
            <article key={item.id} className="testimonial-card">
              <div>
                <Quote size={26} className="testimonial-card__quote-icon" aria-hidden="true" />
                <p className="testimonial-card__text">“{item.quote}”</p>
              </div>

              <div className="testimonial-card__author">
                <div className="testimonial-card__avatar" aria-hidden="true">
                  {item.initials}
                </div>
                <div>
                  <div className="testimonial-card__name">{item.name}</div>
                  <div className="testimonial-card__role">{item.role}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
