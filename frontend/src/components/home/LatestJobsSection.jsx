import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Clock, MapPin } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { LATEST_JOBS } from '../../data/sampleHomepageData';

export default function LatestJobsSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="section section--ice">
      <div ref={ref} className={`container reveal${isVisible ? ' is-visible' : ''}`}>
        <div className="section-header-row">
          <div className="section-header">
            <span className="section-eyebrow">Latest Openings</span>
            <h2 className="section-title">Featured Job Opportunities</h2>
            <p className="section-subtitle">
              Preview structured job listings with clear experience bands, compensation ranges, and
              required engineering skills.
            </p>
          </div>
          <Link to="/jobs" className="btn btn--primary">
            <span>Browse All Jobs</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="jobs-grid">
          {LATEST_JOBS.map((job) => (
            <article key={job.id} className="job-card">
              <div>
                <div className="job-card__header">
                  <div>
                    <h3 className="job-card__title">{job.title}</h3>
                    <div className="job-card__company">{job.company}</div>
                  </div>
                  <span className="job-card__mode">{job.workMode}</span>
                </div>

                <div className="job-card__meta">
                  <span>
                    <MapPin size={14} aria-hidden="true" />
                    {job.location}
                  </span>
                  <span>
                    <Briefcase size={14} aria-hidden="true" />
                    {job.experience}
                  </span>
                  <span>
                    <Clock size={14} aria-hidden="true" />
                    {job.posted}
                  </span>
                </div>

                <div className="job-card__skills">
                  {job.skills.map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="job-card__footer">
                <span className="job-card__salary">{job.salary}</span>
                <Link
                  to={`/jobs?title=${encodeURIComponent(job.title)}`}
                  className="job-card__link"
                >
                  <span>View Role</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
