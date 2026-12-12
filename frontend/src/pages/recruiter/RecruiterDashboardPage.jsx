import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import StatCard from '../../components/portal/StatCard';
import DataTable from '../../components/portal/DataTable';
import StatusBadge from '../../components/portal/StatusBadge';
import FilterBar from '../../components/portal/FilterBar';
import { DonutBreakdownChart, HorizontalBarChart } from '../../components/portal/DashboardCharts';
import { ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { recruiterService } from '../../services/recruiterService';

const STAGE_CHART_META = [
  { key: 'APPLIED', label: 'Applied', color: '#2563eb' },
  { key: 'UNDER_REVIEW', label: 'Under Review', color: '#d97706' },
  { key: 'SHORTLISTED', label: 'Shortlisted', color: '#0284c7' },
  { key: 'SELECTED', label: 'Selected', color: '#16a34a' },
  { key: 'REJECTED', label: 'Rejected', color: '#dc2626' },
];

export default function RecruiterDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [applicantSearch, setApplicantSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('ALL');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await recruiterService.getDashboard();
      setDashboard(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load recruiter dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const postedJobs = dashboard?.postedJobs || [];
  const recentApplications = dashboard?.recentApplications || [];

  const filteredApplicants = useMemo(() => {
    const query = applicantSearch.trim().toLowerCase();
    return recentApplications.filter((app) => {
      const matchesStage = stageFilter === 'ALL' || app.status === stageFilter;
      if (!matchesStage) return false;
      if (!query) return true;
      return (
        (app.name || '').toLowerCase().includes(query) ||
        (app.appliedJobTitle || '').toLowerCase().includes(query) ||
        (app.location || '').toLowerCase().includes(query) ||
        (app.skills || []).some((skill) => skill.toLowerCase().includes(query))
      );
    });
  }, [recentApplications, applicantSearch, stageFilter]);

  const filteredJobs = useMemo(() => {
    const query = jobSearch.trim().toLowerCase();
    return postedJobs.filter((job) => {
      const matchesStatus = jobStatusFilter === 'ALL' || job.status === jobStatusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        (job.title || '').toLowerCase().includes(query) ||
        (job.location || '').toLowerCase().includes(query) ||
        (job.category || '').toLowerCase().includes(query)
      );
    });
  }, [postedJobs, jobSearch, jobStatusFilter]);

  const stageBreakdownItems = useMemo(() => {
    const breakdown = dashboard?.applicationStatusBreakdown || {};
    return STAGE_CHART_META.map((item) => ({
      label: item.label,
      value: Number(breakdown[item.key] || 0),
      color: item.color,
    }));
  }, [dashboard]);

  const jobVolumeItems = useMemo(() => {
    return postedJobs.slice(0, 6).map((job) => ({
      label: job.title,
      value: Number(job.applicantsCount || 0),
    }));
  }, [postedJobs]);

  const applicantColumns = [
    {
      key: 'name',
      header: 'Candidate',
      render: (row) => (
        <Link
          to={`/recruiter/candidates/${row.candidateId ?? row.id}`}
          style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}
        >
          {row.name}
        </Link>
      ),
    },
    { key: 'appliedJobTitle', header: 'Applied Role' },
    { key: 'experience', header: 'Experience' },
    {
      key: 'aiMatchScore',
      header: 'AI Match',
      render: (row) => <span className="status-badge status-badge--blue">{row.aiMatchScore}%</span>,
    },
    {
      key: 'status',
      header: 'Stage',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const jobColumns = [
    {
      key: 'title',
      header: 'Job Title',
      render: (row) => (
        <Link
          to={`/recruiter/jobs/${row.id}/edit`}
          style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}
        >
          {row.title}
        </Link>
      ),
    },
    { key: 'location', header: 'Location' },
    { key: 'employmentType', header: 'Type' },
    { key: 'applicantsCount', header: 'Applicants' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <RecruiterLayout
      pageTitle="Recruiter Dashboard"
      pageSubtitle="Monitor posted requisitions, active roles, applicant pipelines, and AI match rankings."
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
        <LoadingState message="Loading recruiter analytics..." />
      ) : (
        <>
          <div className="portal-stats-grid">
            <StatCard
              label="Total Posted Jobs"
              value={dashboard?.totalPostedJobs ?? 0}
              trend="All company requisitions"
              icon="Briefcase"
            />
            <StatCard
              label="Active Jobs"
              value={dashboard?.activeJobs ?? 0}
              trend="Currently accepting applications"
              icon="CheckCircle2"
            />
            <StatCard
              label="Total Applicants"
              value={dashboard?.totalApplicants ?? 0}
              trend="Across your posted roles"
              icon="Users"
            />
            <StatCard
              label="Shortlisted Candidates"
              value={dashboard?.shortlistedCandidates ?? 0}
              trend="Shortlisted or selected"
              icon="UserCheck"
            />
          </div>

          <div className="two-col-grid">
            <section className="panel-card">
              <div className="panel-card__header">
                <div>
                  <h2 className="panel-card__title">Applicant Pipeline Stages</h2>
                  <p className="panel-card__subtitle">Real-time stage distribution across applicants</p>
                </div>
                <Link to="/recruiter/applications" className="btn btn--secondary btn--sm">
                  Manage Stages
                </Link>
              </div>
              <DonutBreakdownChart
                items={stageBreakdownItems}
                centerLabel="Applicants"
                emptyMessage="No applications received yet across your job postings."
              />
            </section>

            <section className="panel-card">
              <div className="panel-card__header">
                <div>
                  <h2 className="panel-card__title">Applicants per Job</h2>
                  <p className="panel-card__subtitle">Candidate volume across top posted openings</p>
                </div>
                <Link to="/recruiter/jobs/new" className="btn btn--primary btn--sm">
                  Post New Job
                </Link>
              </div>
              <HorizontalBarChart
                items={jobVolumeItems}
                emptyMessage="Post jobs and receive candidate applications to compare applicant volume."
              />
            </section>
          </div>

          <section className="panel-card">
            <div className="panel-card__header">
              <div>
                <h2 className="panel-card__title">Recent Applications</h2>
                <p className="panel-card__subtitle">Filter candidates by name, role, skill, or stage</p>
              </div>
              <Link to="/recruiter/applicants" className="btn btn--secondary btn--sm">
                View All Applicants
              </Link>
            </div>

            <div style={{ marginBottom: 14 }}>
              <FilterBar
                searchValue={applicantSearch}
                onSearchChange={setApplicantSearch}
                searchPlaceholder="Search applicants by name, job title, or skill..."
                filters={[
                  {
                    name: 'applicantStage',
                    label: 'Filter applicants by stage',
                    value: stageFilter,
                    onChange: setStageFilter,
                    options: [
                      { value: 'ALL', label: 'All Stages' },
                      { value: 'APPLIED', label: 'Applied' },
                      { value: 'UNDER_REVIEW', label: 'Under Review' },
                      { value: 'SHORTLISTED', label: 'Shortlisted' },
                      { value: 'SELECTED', label: 'Selected' },
                      { value: 'REJECTED', label: 'Rejected' },
                    ],
                  },
                ]}
                onReset={() => {
                  setApplicantSearch('');
                  setStageFilter('ALL');
                }}
              />
            </div>

            <DataTable
              columns={applicantColumns}
              rows={filteredApplicants}
              rowKey="applicationId"
              loading={false}
              emptyTitle="No matching applicants"
              emptyDescription="Applicants will appear here once candidates apply to your posted jobs."
            />
          </section>

          <section className="panel-card">
            <div className="panel-card__header">
              <div>
                <h2 className="panel-card__title">Your Job Postings</h2>
                <p className="panel-card__subtitle">Quick overview of posted roles and live status</p>
              </div>
              <Link to="/recruiter/jobs" className="btn btn--secondary btn--sm">
                Manage All Jobs
              </Link>
            </div>

            <div style={{ marginBottom: 14 }}>
              <FilterBar
                searchValue={jobSearch}
                onSearchChange={setJobSearch}
                searchPlaceholder="Search posted jobs by title, category, or location..."
                filters={[
                  {
                    name: 'jobStatus',
                    label: 'Filter jobs by status',
                    value: jobStatusFilter,
                    onChange: setJobStatusFilter,
                    options: [
                      { value: 'ALL', label: 'All Statuses' },
                      { value: 'ACTIVE', label: 'Active' },
                      { value: 'DRAFT', label: 'Draft' },
                      { value: 'CLOSED', label: 'Closed' },
                    ],
                  },
                ]}
                onReset={() => {
                  setJobSearch('');
                  setJobStatusFilter('ALL');
                }}
              />
            </div>

            <DataTable
              columns={jobColumns}
              rows={filteredJobs}
              loading={false}
              emptyTitle="No matching job postings"
              emptyDescription="Create a new job posting or clear your search filters."
            />
          </section>
        </>
      )}
    </RecruiterLayout>
  );
}
