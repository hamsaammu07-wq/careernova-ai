import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bookmark, Briefcase, Clock, MapPin } from 'lucide-react';
import CandidateLayout from '../../layouts/CandidateLayout';
import FilterBar from '../../components/portal/FilterBar';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { JOB_CATEGORIES } from '../../data/sampleHomepageData';
import { useSavedJobs } from '../../hooks/useSavedJobs';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../services/apiClient';
import { jobService } from '../../services/jobService';

export default function BrowseJobsPage({ publicView = false }) {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('title') || '');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [workMode, setWorkMode] = useState('ALL');
  const [employmentType, setEmploymentType] = useState('ALL');

  const { isSaved, toggleSavedJob } = useSavedJobs();
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      jobService
        .getJobs({
          title: search.trim(),
          location: locationFilter.trim(),
          category,
          workMode,
          employmentType,
        })
        .then((list) => {
          if (!active) return;
          setJobs(list);
        })
        .catch((err) => {
          if (!active) return;
          setError(getApiErrorMessage(err, 'Unable to load job listings from backend API.'));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, locationFilter, category, workMode, employmentType]);

  const handleToggleSave = async (jobId) => {
    try {
      const savedBefore = isSaved(jobId);
      await toggleSavedJob(jobId);
      showSuccess(savedBefore ? 'Removed from saved jobs.' : 'Job saved to your shortlist.');
    } catch (err) {
      showError(getApiErrorMessage(err, 'Sign in as a candidate to save jobs.'));
    }
  };

  const detailBase = publicView ? '/jobs' : '/candidate/jobs';

  const content = (
    <div style={{ display: 'grid', gap: 20 }}>
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search job title, skill, or company..."
        filters={[
          {
            name: 'category',
            label: 'Filter by category',
            value: category,
            onChange: setCategory,
            options: [
              { value: 'ALL', label: 'All Categories' },
              ...JOB_CATEGORIES.map((c) => ({ value: c.slug, label: c.name })),
            ],
          },
          {
            name: 'workMode',
            label: 'Filter by work mode',
            value: workMode,
            onChange: setWorkMode,
            options: [
              { value: 'ALL', label: 'All Work Modes' },
              { value: 'Remote', label: 'Remote' },
              { value: 'Hybrid', label: 'Hybrid' },
              { value: 'On-site', label: 'On-site' },
            ],
          },
          {
            name: 'employmentType',
            label: 'Filter by employment type',
            value: employmentType,
            onChange: setEmploymentType,
            options: [
              { value: 'ALL', label: 'All Types' },
              { value: 'Full-Time', label: 'Full-Time' },
              { value: 'Part-Time', label: 'Part-Time' },
              { value: 'Contract', label: 'Contract' },
              { value: 'Internship', label: 'Internship' },
            ],
          },
        ]}
        onReset={() => {
          setSearch('');
          setLocationFilter('');
          setCategory('ALL');
          setWorkMode('ALL');
          setEmploymentType('ALL');
        }}
      />

      <div className="filter-bar" style={{ paddingBlock: 10 }}>
        <label className="filter-bar__search">
          <MapPin size={16} color="#64748b" aria-hidden="true" />
          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Filter by city, state, or remote..."
            aria-label="Filter by location"
          />
        </label>
      </div>

      {loading ? (
        <LoadingState message="Searching open positions..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No jobs found"
          description="No active openings match your current search and filter criteria."
        />
      ) : (
        <div className="jobs-grid">
          {jobs.map((job) => {
            const saved = isSaved(job.id);
            return (
              <article key={job.id} className="job-card">
                <div>
                  <div className="job-card__header">
                    <div>
                      <h2 className="job-card__title">{job.title}</h2>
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
                      {job.postedDate ? String(job.postedDate).slice(0, 10) : 'Recent'}
                    </span>
                  </div>

                  <div className="job-card__skills">
                    {(job.skills || []).map((skill) => (
                      <span key={skill} className="skill-pill">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="job-card__footer">
                  <span className="job-card__salary">{job.salary}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                      type="button"
                      className={`btn btn--sm ${saved ? 'btn--primary' : 'btn--secondary'}`}
                      onClick={() => handleToggleSave(job.id)}
                      aria-label={saved ? 'Unsave job' : 'Save job'}
                    >
                      <Bookmark size={14} aria-hidden="true" />
                    </button>
                    <Link to={`${detailBase}/${job.id}`} className="job-card__link">
                      <span>Details</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );

  if (publicView) {
    return (
      <section className="section section--ice" style={{ minHeight: '72vh' }}>
        <div className="container" style={{ display: 'grid', gap: 24 }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <span className="section-eyebrow">Job Board</span>
            <h1 className="section-title">Browse Open Opportunities</h1>
            <p className="section-subtitle">
              Filter live roles across 20 specialized tracks by skill, work mode, employment type,
              and location.
            </p>
          </div>
          {content}
        </div>
      </section>
    );
  }

  return (
    <CandidateLayout
      pageTitle="Browse Jobs"
      pageSubtitle="Explore curated opportunities and save or apply directly."
    >
      {content}
    </CandidateLayout>
  );
}
