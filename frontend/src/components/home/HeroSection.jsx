import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Briefcase, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { scrollToHomeSection } from '../../utils/scrollNavigation';

export default function HeroSection() {
  const [jobTitle, setJobTitle] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();
  const routeLocation = useLocation();

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (jobTitle.trim()) {
      params.set('title', jobTitle.trim());
    }
    if (location.trim()) {
      params.set('location', location.trim());
    }
    const query = params.toString();
    navigate(query ? `/jobs?${query}` : '/jobs');
  };

  return (
    <section className="hero">
      <div className="container hero__grid">
        <div>
          <div className="hero__badge">
            <Sparkles size={15} aria-hidden="true" />
            <span>AI-Powered Commercial Career Platform</span>
          </div>

          <h1 className="hero__title">
            Accelerate Your Career with{' '}
            <span className="hero__title-accent">Intelligent Job Matching</span>
          </h1>

          <p className="hero__tagline">Your Skills. Your Future. Your Career.</p>

          <p className="hero__description">
            Connect directly with verified technology and enterprise employers. Discover roles
            aligned to your real engineering, analytical, and leadership capabilities.
          </p>

          <form className="hero-search" onSubmit={handleSearch} role="search">
            <label className="hero-search__field">
              <Search size={18} aria-hidden="true" />
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Search by job title or skill (e.g. Java Developer)"
                aria-label="Search by job title"
              />
            </label>

            <label className="hero-search__field">
              <MapPin size={18} aria-hidden="true" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location (e.g. Bengaluru, Remote)"
                aria-label="Search by location"
              />
            </label>

            <button type="submit" className="btn btn--primary">
              <span>Find Jobs</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>

          <div className="hero__cta-row">
            <button
              type="button"
              className="btn btn--ghost-light"
              onClick={() => scrollToHomeSection('job-categories', navigate, routeLocation.pathname)}
            >
              Explore Careers
            </button>
            <Link to="/register" className="btn btn--ghost-light">
              Create Candidate Profile
            </Link>
            <span className="hero__meta-note">20 specialized career tracks ready to explore</span>
          </div>
        </div>

        <aside className="hero-showcase" aria-label="CareerNova AI matching overview">
          <div className="hero-showcase__header">
            <h2 className="hero-showcase__title">Skill Alignment Preview</h2>
            <span className="hero-showcase__pill">Sample UI View</span>
          </div>

          <div className="hero-showcase__items">
            <div className="hero-showcase__item">
              <div className="hero-showcase__item-left">
                <div className="hero-showcase__icon">
                  <BrainCircuit size={19} aria-hidden="true" />
                </div>
                <div>
                  <div className="hero-showcase__item-title">Java 21 & Spring Boot Architecture</div>
                  <div className="hero-showcase__item-sub">Backend & Microservices Track</div>
                </div>
              </div>
              <span className="hero-showcase__score">96% Fit</span>
            </div>

            <div className="hero-showcase__item">
              <div className="hero-showcase__item-left">
                <div className="hero-showcase__icon">
                  <Briefcase size={19} aria-hidden="true" />
                </div>
                <div>
                  <div className="hero-showcase__item-title">Full Stack React & REST APIs</div>
                  <div className="hero-showcase__item-sub">Product Engineering Track</div>
                </div>
              </div>
              <span className="hero-showcase__score">91% Fit</span>
            </div>

            <div className="hero-showcase__item">
              <div className="hero-showcase__item-left">
                <div className="hero-showcase__icon">
                  <ShieldCheck size={19} aria-hidden="true" />
                </div>
                <div>
                  <div className="hero-showcase__item-title">Verified Employer Pipeline</div>
                  <div className="hero-showcase__item-sub">Transparent Skill & Salary Bands</div>
                </div>
              </div>
              <span className="hero-showcase__score">Verified</span>
            </div>
          </div>

          <div className="hero-showcase__footer">
            <span>Powered by CareerNova AI Engine</span>
            <span>Java 21 • Spring Boot • React</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
