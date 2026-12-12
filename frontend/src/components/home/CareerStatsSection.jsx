import { useScrollReveal } from '../../hooks/useScrollReveal';
import { CAREER_STATS } from '../../data/sampleHomepageData';

export default function CareerStatsSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="stats-band" aria-label="CareerNova AI platform metrics">
      <div ref={ref} className={`container reveal${isVisible ? ' is-visible' : ''}`}>
        <div className="section-header section-header--center" style={{ marginBottom: 40 }}>
          <h2 className="section-title" style={{ color: '#ffffff' }}>
            Career Statistics & Benchmarks
          </h2>
          <p className="section-subtitle" style={{ color: '#cbd5e1' }}>
            Sample platform benchmarks illustrating CareerNova AI’s structured hiring ecosystem.
          </p>
        </div>

        <div className="stats-grid">
          {CAREER_STATS.map((stat) => (
            <div key={stat.label} className="stat-card">
              <div className="stat-card__value">{stat.value}</div>
              <div className="stat-card__label">{stat.label}</div>
              <div className="stat-card__note">{stat.note}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
