import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw, Sparkles, Upload } from 'lucide-react';
import CandidateLayout from '../../layouts/CandidateLayout';
import StatCard from '../../components/portal/StatCard';
import DataTable from '../../components/portal/DataTable';
import StatusBadge from '../../components/portal/StatusBadge';
import FilterBar from '../../components/portal/FilterBar';
import { DonutBreakdownChart } from '../../components/portal/DashboardCharts';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';

const STATUS_CHART_META = [
  { key: 'APPLIED', label: 'Applied', color: '#2563eb' },
  { key: 'UNDER_REVIEW', label: 'Under Review', color: '#d97706' },
  { key: 'SHORTLISTED', label: 'Shortlisted', color: '#0284c7' },
  { key: 'SELECTED', label: 'Selected', color: '#16a34a' },
  { key: 'REJECTED', label: 'Rejected', color: '#dc2626' },
];

export default function CandidateDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('ALL');
  const [jobSearch, setJobSearch] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('ALL');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await candidateService.getDashboard();
      setDashboard(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load candidate dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const recentApplications = dashboard?.recentApplications || [];
  const recommendedJobs = dashboard?.recommendedJobs || [];
  const resumeAnalysis = dashboard?.resumeAnalysis || null;
  const profileCompletion = dashboard?.profileCompletion ?? 0;

  const filteredApplications = useMemo(() => {
    const query = appSearch.trim().toLowerCase();
    return recentApplications.filter((app) => {
      const matchesStatus = appStatusFilter === 'ALL' || app.status === appStatusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        (app.jobTitle || '').toLowerCase().includes(query) ||
        (app.company || '').toLowerCase().includes(query) ||
        (app.location || '').toLowerCase().includes(query)
      );
    });
  }, [recentApplications, appSearch, appStatusFilter]);

  const filteredJobs = useMemo(() => {
    const query = jobSearch.trim().toLowerCase();
    return recommendedJobs.filter((job) => {
      const normalizedWorkMode = String(job.workMode || '').toUpperCase().replace(/[^A-Z]/g, '');
      const matchesMode =
        workModeFilter === 'ALL' ||
        normalizedWorkMode === workModeFilter;
      if (!matchesMode) return false;
      if (!query) return true;
      return (
        (job.title || '').toLowerCase().includes(query) ||
        (job.company || '').toLowerCase().includes(query) ||
        (job.location || '').toLowerCase().includes(query) ||
        (job.skills || []).some((skill) => skill.toLowerCase().includes(query))
      );
    });
  }, [recommendedJobs, jobSearch, workModeFilter]);

  const statusBreakdownItems = useMemo(() => {
    const breakdown = dashboard?.applicationStatusBreakdown || {};
    return STATUS_CHART_META.map((item) => ({
      label: item.label,
      value: Number(breakdown[item.key] || 0),
      color: item.color,
    }));
  }, [dashboard]);

  const columns = [
    {
      key: 'jobTitle',
      header: 'Role',
      render: (row) => (
        <Link
          to={`/candidate/jobs/${row.jobId}`}
          style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}
        >
          {row.jobTitle}
        </Link>
      ),
    },
    { key: 'company', header: 'Company' },
    {
      key: 'appliedDate',
      header: 'Applied',
      render: (row) => (row.appliedDate ? String(row.appliedDate).slice(0, 10) : '—'),
    },
    {
      key: 'aiMatchScore',
      header: 'AI Match',
      render: (row) => <strong>{row.aiMatchScore}%</strong>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <CandidateLayout
      pageTitle="Candidate Dashboard"
      pageSubtitle="Track your applications, AI role matches, profile completeness, and resume readiness."
    >
      <ErrorBanner message={error} />

      {error && (
        <div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={loadDashboard}>
            <RefreshCw size={14} aria-hidden="true" />
            <span>Retry Loading Dashboard</span>
          </button>
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading your candidate metrics..." />
      ) : (
        <>
          <div className="portal-stats-grid">
            <StatCard
              label="Total Applications"
              value={dashboard?.totalApplications ?? 0}
              trend="Submitted across employers"
              icon="FileText"
            />
            <StatCard
              label="Saved Jobs"
              value={dashboard?.savedJobs ?? 0}
              trend="Bookmarked opportunities"
              icon="Bookmark"
            />
            <StatCard
              label="Shortlisted Applications"
              value={dashboard?.shortlistedApplications ?? 0}
              trend="Shortlisted or selected"
              icon="Award"
            />
            <StatCard
              label="Profile Completion"
              value={`${profileCompletion}%`}
              trend={profileCompletion >= 80 ? 'Strong recruiter visibility' : 'Complete remaining profile fields'}
              icon="UserCheck"
            />
          </div>

          <section className="panel-card">
            <div className="panel-card__header">
              <div>
                <h2 className="panel-card__title">Profile Completion</h2>
                <p className="panel-card__subtitle">
                  Complete your headline, location, bio, experience, and skills to improve match quality
                </p>
              </div>
              <Link to="/candidate/profile" className="btn btn--secondary btn--sm">
                Edit Profile ({profileCompletion}%)
              </Link>
            </div>
            <div className="progress-track" aria-label={`Profile completion ${profileCompletion}%`}>
              <div className="progress-fill" style={{ width: `${profileCompletion}%` }} />
            </div>
          </section>

          <div className="two-col-grid">
            <section className="panel-card">
              <div className="panel-card__header">
                <div>
                  <h2 className="panel-card__title">Application Status Breakdown</h2>
                  <p className="panel-card__subtitle">Live distribution across hiring stages</p>
                </div>
                <Link to="/candidate/applications" className="btn btn--secondary btn--sm">
                  Application Tracking
                </Link>
              </div>
              <DonutBreakdownChart
                items={statusBreakdownItems}
                centerLabel="Applications"
                emptyMessage="Submit an application to visualize your hiring pipeline stages."
              />
            </section>

            <section className="panel-card">
              <div className="panel-card__header">
                <div>
                  <h2 className="panel-card__title">Resume Analysis</h2>
                  <p className="panel-card__subtitle">
                    {resumeAnalysis?.analysisLabel || 'ATS scoring and AI skill evaluation'}
                  </p>
                </div>
                <Link to="/candidate/ai-resume-analyzer" className="btn btn--secondary btn--sm">
                  {resumeAnalysis ? 'View Full Analysis' : 'Analyze Resume'}
                </Link>
              </div>

              {!resumeAnalysis ? (
                <EmptyState
                  title="No resume analyzed yet"
                  description="Upload a PDF resume to unlock ATS compatibility scoring, skill extraction, and role match scores."
                  action={
                    <Link to="/candidate/resume-upload" className="btn btn--primary btn--sm">
                      <Upload size={14} aria-hidden="true" />
                      <span>Upload PDF Resume</span>
                    </Link>
                  }
                />
              ) : (
                <div style={{ display: 'grid', gap: 14 }}>
                  <div className="portal-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))' }}>
                    <div style={{ padding: 12, borderRadius: 10, backgroundColor: 'var(--cn-slate-100)' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--cn-slate-500)', fontWeight: 600 }}>Overall</div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--cn-navy-900)' }}>
                        {resumeAnalysis.overallScore}/100
                      </div>
                    </div>
                    <div style={{ padding: 12, borderRadius: 10, backgroundColor: 'var(--cn-slate-100)' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--cn-slate-500)', fontWeight: 600 }}>ATS Fit</div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--cn-navy-900)' }}>
                        {resumeAnalysis.atsCompatibility}%
                      </div>
                    </div>
                    <div style={{ padding: 12, borderRadius: 10, backgroundColor: 'var(--cn-slate-100)' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--cn-slate-500)', fontWeight: 600 }}>Job Match</div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--cn-navy-900)' }}>
                        {resumeAnalysis.jobCompatibilityScore}%
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.86rem', color: 'var(--cn-slate-600)' }}>
                    Latest file: <strong>{resumeAnalysis.fileName}</strong>
                  </div>

                  {resumeAnalysis.detectedSkills?.length > 0 && (
                    <div className="job-card__skills" style={{ marginBottom: 0 }}>
                      {resumeAnalysis.detectedSkills.slice(0, 8).map((skill) => (
                        <span key={skill} className="skill-pill">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          <section className="panel-card">
            <div className="panel-card__header">
              <div>
                <h2 className="panel-card__title">Recent Applications</h2>
                <p className="panel-card__subtitle">Filter your latest submissions by keyword or stage</p>
              </div>
              <Link to="/candidate/applications" className="btn btn--secondary btn--sm">
                View All Applications
              </Link>
            </div>

            <div style={{ marginBottom: 14 }}>
              <FilterBar
                searchValue={appSearch}
                onSearchChange={setAppSearch}
                searchPlaceholder="Search by job title, company, or location..."
                filters={[
                  {
                    name: 'applicationStatus',
                    label: 'Filter applications by status',
                    value: appStatusFilter,
                    onChange: setAppStatusFilter,
                    options: [
                      { value: 'ALL', label: 'All Statuses' },
                      { value: 'APPLIED', label: 'Applied' },
                      { value: 'UNDER_REVIEW', label: 'Under Review' },
                      { value: 'SHORTLISTED', label: 'Shortlisted' },
                      { value: 'SELECTED', label: 'Selected' },
                      { value: 'REJECTED', label: 'Rejected' },
                    ],
                  },
                ]}
                onReset={() => {
                  setAppSearch('');
                  setAppStatusFilter('ALL');
                }}
              />
            </div>

            <DataTable
              columns={columns}
              rows={filteredApplications}
              loading={false}
              emptyTitle="No matching applications"
              emptyDescription="Browse open jobs or reset your filters to view recent submissions."
            />
          </section>

          <section className="panel-card">
            <div className="panel-card__header">
              <div>
                <h2 className="panel-card__title">Recommended Jobs</h2>
                <p className="panel-card__subtitle">Matched live from active openings and your skill profile</p>
              </div>
              <Link to="/candidate/ai-recommendations" className="btn btn--secondary btn--sm">
                All Recommendations
              </Link>
            </div>

            <div style={{ marginBottom: 14 }}>
              <FilterBar
                searchValue={jobSearch}
                onSearchChange={setJobSearch}
                searchPlaceholder="Search recommended roles, companies, or skills..."
                filters={[
                  {
                    name: 'workMode',
                    label: 'Filter recommended jobs by work mode',
                    value: workModeFilter,
                    onChange: setWorkModeFilter,
                    options: [
                      { value: 'ALL', label: 'All Work Modes' },
                      { value: 'REMOTE', label: 'Remote' },
                      { value: 'HYBRID', label: 'Hybrid' },
                      { value: 'ONSITE', label: 'Onsite' },
                    ],
                  },
                ]}
                onReset={() => {
                  setJobSearch('');
                  setWorkModeFilter('ALL');
                }}
              />
            </div>

            {filteredJobs.length === 0 ? (
              <EmptyState
                title="No recommended jobs match your filters"
                description="Update your profile skills or adjust your search criteria."
                action={
                  <Link to="/candidate/jobs" className="btn btn--primary btn--sm">
                    Browse All Jobs
                  </Link>
                }
              />
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    style={{
                      padding: 15,
                      borderRadius: 10,
                      border: '1px solid var(--cn-slate-200)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}>{job.title}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--cn-slate-500)' }}>
                        {job.company} • {job.location} {job.workMode ? `• ${job.workMode}` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {job.aiMatchScore !== null && job.aiMatchScore !== undefined && (
                        <span className="status-badge status-badge--blue">
                          <Sparkles size={12} style={{ marginRight: 4 }} aria-hidden="true" />
                          {job.aiMatchScore}% Fit
                        </span>
                      )}
                      <Link to={`/candidate/jobs/${job.id}`} className="btn btn--primary btn--sm">
                        <span>View Role</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </CandidateLayout>
  );
}
