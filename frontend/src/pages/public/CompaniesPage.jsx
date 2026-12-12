import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { jobService } from '../../services/jobService';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('ALL');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    jobService
      .getCompanies()
      .then((list) => {
        if (!active) return;
        setCompanies(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load companies from backend API.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const industries = useMemo(
    () => Array.from(new Set(companies.map((c) => c.industry).filter(Boolean))),
    [companies]
  );

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      const matchesSearch =
        !search.trim() ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.location.toLowerCase().includes(search.toLowerCase());
      const matchesIndustry = industry === 'ALL' || c.industry === industry;
      return matchesSearch && matchesIndustry;
    });
  }, [companies, search, industry]);

  return (
    <section className="section section--ice" style={{ minHeight: '72vh' }}>
      <div className="container" style={{ display: 'grid', gap: 24 }}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <span className="section-eyebrow">Verified Employers</span>
          <h1 className="section-title">Explore Hiring Companies</h1>
          <p className="section-subtitle">
            Discover organizations actively recruiting engineers, data scientists, designers, and
            business analysts on CareerNova AI.
          </p>
        </div>

        <ErrorBanner message={error} />

        <FilterBar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search company name or location..."
          filters={[
            {
              name: 'industry',
              label: 'Filter by industry',
              value: industry,
              onChange: setIndustry,
              options: [
                { value: 'ALL', label: 'All Industries' },
                ...industries.map((ind) => ({ value: ind, label: ind })),
              ],
            },
          ]}
          onReset={() => {
            setSearch('');
            setIndustry('ALL');
          }}
        />

        {loading ? (
          <LoadingState message="Loading companies directory..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No companies found"
            description="No organizations matched your search criteria or none are registered yet."
          />
        ) : (
          <div className="companies-grid">
            {filtered.map((company) => {
              const initials = (company.name || 'CN')
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() || '')
                .join('');
              return (
                <article key={company.id} className="company-card">
                  <div>
                    <div className="company-card__top">
                      <div className="company-card__logo" aria-hidden="true">
                        {initials}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <h2 className="company-card__name">{company.name}</h2>
                          <StatusBadge status={company.status} />
                        </div>
                        <div className="company-card__industry">{company.industry}</div>
                      </div>
                    </div>
                    <p className="company-card__desc">{company.description}</p>
                  </div>

                  <div className="company-card__footer">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <MapPin size={14} aria-hidden="true" />
                      {company.location}
                    </span>
                    {company.companySize && <span>{company.companySize}</span>}
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <Link
                      to={`/jobs?title=${encodeURIComponent(company.name)}`}
                      className="btn btn--secondary btn--sm"
                      style={{ width: '100%' }}
                    >
                      <span>Explore {company.openRoles} Open Roles</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
