import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import IconResolver from '../common/IconResolver';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { JOB_CATEGORIES } from '../../data/sampleHomepageData';

export default function JobCategoriesSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section id="job-categories" className="section section--ice">
      <div ref={ref} className={`container reveal${isVisible ? ' is-visible' : ''}`}>
        <div className="section-header-row">
          <div className="section-header">
            <span className="section-eyebrow">Career Tracks</span>
            <h2 className="section-title">Explore High-Demand Job Categories</h2>
            <p className="section-subtitle">
              Navigate 20 specialized technology, data, design, and business disciplines tailored to
              modern hiring demand.
            </p>
          </div>
          <span className="sample-note">
            <Info size={14} aria-hidden="true" />
            Sample role counts shown for layout preview
          </span>
        </div>

        <div className="categories-grid">
          {JOB_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              to={`/jobs?category=${encodeURIComponent(category.slug)}`}
              className="category-card"
            >
              <span className="category-card__icon">
                <IconResolver name={category.iconKey} size={21} />
              </span>
              <span>
                <span className="category-card__name" style={{ display: 'block' }}>
                  {category.name}
                </span>
                <span className="category-card__meta">{category.sampleCount}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
