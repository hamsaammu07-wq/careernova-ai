import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, FileSearch, Sparkles, Target } from 'lucide-react';
import { SAMPLE_CAREER_RESOURCES } from '../../data/samplePortalData';

export default function CareerResourcesPage() {
  return (
    <section className="section section--ice" style={{ minHeight: '72vh' }}>
      <div className="container" style={{ display: 'grid', gap: 36 }}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <span className="section-eyebrow">Career Resources</span>
          <h1 className="section-title">AI Career Guides & Interview Readiness</h1>
          <p className="section-subtitle">
            Practical preparation tracks for technical interviews, ATS resume formatting, and
            role transitions.
          </p>
        </div>

        <div className="three-col-grid">
          {SAMPLE_CAREER_RESOURCES.map((article) => (
            <article key={article.id} className="feature-card">
              <div className="feature-card__icon">
                <BookOpen size={22} aria-hidden="true" />
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--cn-royal-600)', marginBottom: 6 }}>
                {article.category} • {article.readTime}
              </div>
              <h2 className="feature-card__title">{article.title}</h2>
              <p className="feature-card__desc">{article.summary}</p>
            </article>
          ))}
        </div>

        <div className="panel-card">
          <div className="panel-card__header">
            <div>
              <h2 className="panel-card__title">Interactive AI Career Tools</h2>
              <p className="panel-card__subtitle">
                Launch CareerNova AI diagnostics directly inside your candidate workspace.
              </p>
            </div>
          </div>

          <div className="three-col-grid">
            <Link to="/candidate/ai-resume-analyzer" className="category-card">
              <span className="category-card__icon">
                <FileSearch size={20} aria-hidden="true" />
              </span>
              <span>
                <span className="category-card__name" style={{ display: 'block' }}>
                  AI Resume Analyzer
                </span>
                <span className="category-card__meta">ATS & keyword scoring</span>
              </span>
              <ArrowRight size={16} style={{ marginLeft: 'auto' }} aria-hidden="true" />
            </Link>

            <Link to="/candidate/skill-gap" className="category-card">
              <span className="category-card__icon">
                <Target size={20} aria-hidden="true" />
              </span>
              <span>
                <span className="category-card__name" style={{ display: 'block' }}>
                  Skill Gap Analysis
                </span>
                <span className="category-card__meta">Role readiness roadmap</span>
              </span>
              <ArrowRight size={16} style={{ marginLeft: 'auto' }} aria-hidden="true" />
            </Link>

            <Link to="/candidate/ai-recommendations" className="category-card">
              <span className="category-card__icon">
                <Sparkles size={20} aria-hidden="true" />
              </span>
              <span>
                <span className="category-card__name" style={{ display: 'block' }}>
                  AI Job Recommendations
                </span>
                <span className="category-card__meta">Matched role feed</span>
              </span>
              <ArrowRight size={16} style={{ marginLeft: 'auto' }} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
