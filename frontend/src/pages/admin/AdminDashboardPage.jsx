import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/portal/StatCard';
import DataTable from '../../components/portal/DataTable';
import StatusBadge from '../../components/portal/StatusBadge';
import FilterBar from '../../components/portal/FilterBar';
import { DonutBreakdownChart, HorizontalBarChart } from '../../components/portal/DashboardCharts';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { adminService } from '../../services/adminService';

const COMPANY_CHART_META = [
  { key: 'VERIFIED', label: 'Verified', color: '#16a34a' },
  { key: 'PENDING', label: 'Pending', color: '#d97706' },
  { key: 'SUSPENDED', label: 'Suspended', color: '#dc2626' },
];

const APPLICATION_CHART_META = [
  { key: 'APPLIED', label: 'Applied', color: '#2563eb' },
  { key: 'UNDER_REVIEW', label: 'Under Review', color: '#d97706' },
  { key: 'SHORTLISTED', label: 'Shortlisted', color: '#0284c7' },
  { key: 'SELECTED', label: 'Selected', color: '#16a34a' },
  { key: 'REJECTED', label: 'Rejected', color: '#dc2626' },
];

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activitySearch, setActivitySearch] = useState('');
  const [activityCategory, setActivityCategory] = useState('ALL');
  const [companySearch, setCompanySearch] = useState('');
  const [companyStatus, setCompanyStatus] = useState('ALL');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getDashboard();
      setDashboard(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load admin dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const companyStatsItems = useMemo(() => {
    const stats = dashboard?.companyStatistics || {};
    return COMPANY_CHART_META.map((item) => ({
      label: item.label,
      value: Number(stats[item.key] || 0),
      color: item.color,
    }));
  }, [dashboard]);

  const appStatusItems = useMemo(() => {
    const breakdown = dashboard?.applicationStatusBreakdown || {};
    return APPLICATION_CHART_META.map((item) => ({
      label: item.label,
      value: Number(breakdown[item.key] || 0),
      color: item.color,
    }));
  }, [dashboard]);

  const platformActivity = dashboard?.platformActivity || [];
  const recentCompanies = dashboard?.recentCompanies || [];

  const activityCategories = useMemo(() => {
    const unique = Array.from(new Set(platformActivity.map((item) => item.category).filter(Boolean)));
    return [
      { value: 'ALL', label: 'All Categories' },
      ...unique.map((category) => ({ value: category, label: category })),
    ];
  }, [platformActivity]);

  const filteredActivity = useMemo(() => {
    const query = activitySearch.trim().toLowerCase();
    return platformActivity.filter((item) => {
      const matchesCat = activityCategory === 'ALL' || item.category === activityCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      return (
        (item.title || '').toLowerCase().includes(query) ||
        (item.detail || '').toLowerCase().includes(query) ||
        (item.category || '').toLowerCase().includes(query)
      );
    });
  }, [platformActivity, activitySearch, activityCategory]);

  const filteredCompanies = useMemo(() => {
    const query = companySearch.trim().toLowerCase();
    return recentCompanies.filter((company) => {
      const matchesStatus = companyStatus === 'ALL' || company.status === companyStatus;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        (company.name || '').toLowerCase().includes(query) ||
        (company.industry || '').toLowerCase().includes(query) ||
        (company.location || '').toLowerCase().includes(query)
      );
    });
  }, [recentCompanies, companySearch, companyStatus]);

  const columns = [
    { key: 'name', header: 'Company', render: (row) => <strong>{row.name}</strong> },
    { key: 'industry', header: 'Industry' },
    { key: 'location', header: 'Location' },
    { key: 'openRoles', header: 'Open Roles' },
    { key: 'status', header: 'Verification', render: (row) => <StatusBadge status={row.status} /> },
  ];

  const companyCounts = dashboard?.companyStatistics || {};

  return (
    <AdminLayout
      pageTitle="Admin Dashboard"
      pageSubtitle="Platform governance, real-time analytics, company verification, and operational activity."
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
        <LoadingState message="Loading platform metrics..." />
      ) : (
        <>
          <div className="portal-stats-grid">
            <StatCard
              label="Total Candidates"
              value={(dashboard?.totalCandidates ?? 0).toLocaleString()}
              trend="Registered candidate accounts"
              icon="Users"
            />
            <StatCard
              label="Total Recruiters"
              value={(dashboard?.totalRecruiters ?? 0).toLocaleString()}
              trend={`${companyCounts.VERIFIED ?? 0} verified companies`}
              icon="UserCheck"
            />
            <StatCard
              label="Total Jobs"
              value={(dashboard?.totalJobs ?? 0).toLocaleString()}
              trend={`${dashboard?.activeJobs ?? 0} active listings`}
              icon="Briefcase"
            />
            <StatCard
              label="Total Applications"
              value={(dashboard?.totalApplications ?? 0).toLocaleString()}
              trend={`${(dashboard?.aiAnalysesRun ?? 0).toLocaleString()} AI resume analyses`}
              icon="BarChart3"
            />
          </div>

          <div className="two-col-grid">
            <section className="panel-card">
              <div className="panel-card__header">
                <div>
                  <h2 className="panel-card__title">Company Statistics</h2>
                  <p className="panel-card__subtitle">
                    Verified ({companyCounts.VERIFIED ?? 0}), Pending ({companyCounts.PENDING ?? 0}), Suspended ({companyCounts.SUSPENDED ?? 0})
                  </p>
                </div>
                <Link to="/admin/companies" className="btn btn--secondary btn--sm">
                  Manage Companies
                </Link>
              </div>
              <DonutBreakdownChart
                items={companyStatsItems}
                centerLabel="Companies"
                emptyMessage="No employer companies registered yet."
              />
            </section>

            <section className="panel-card">
              <div className="panel-card__header">
                <div>
                  <h2 className="panel-card__title">Application Pipeline Breakdown</h2>
                  <p className="panel-card__subtitle">Platform-wide hiring status distribution</p>
                </div>
                <Link to="/admin/statistics" className="btn btn--secondary btn--sm">
                  Platform Statistics
                </Link>
              </div>
              <HorizontalBarChart
                items={appStatusItems}
                emptyMessage="No candidate applications submitted on the platform yet."
              />
            </section>
          </div>

          <section className="panel-card">
            <div className="panel-card__header">
              <div>
                <h2 className="panel-card__title">Platform Activity</h2>
                <p className="panel-card__subtitle">Latest jobs, applications, company updates, and resume analyses</p>
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <FilterBar
                searchValue={activitySearch}
                onSearchChange={setActivitySearch}
                searchPlaceholder="Search activity events..."
                filters={[
                  {
                    name: 'activityCategory',
                    label: 'Filter platform activity by category',
                    value: activityCategory,
                    onChange: setActivityCategory,
                    options: activityCategories,
                  },
                ]}
                onReset={() => {
                  setActivitySearch('');
                  setActivityCategory('ALL');
                }}
              />
            </div>

            {filteredActivity.length === 0 ? (
              <EmptyState
                title="No matching platform activity"
                description="Recent database events will appear here as users interact with the platform."
              />
            ) : (
              <div className="activity-feed">
                {filteredActivity.map((event, index) => (
                  <div key={`${event.category}-${event.timestamp || index}-${index}`} className="activity-feed__item">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="status-badge status-badge--blue">{event.category}</span>
                        <span className="activity-feed__title">{event.title}</span>
                      </div>
                      <p className="activity-feed__detail">{event.detail}</p>
                    </div>
                    <span className="activity-feed__time">
                      {event.timestamp ? String(event.timestamp).replace('T', ' ').slice(0, 16) : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel-card">
            <div className="panel-card__header">
              <div>
                <h2 className="panel-card__title">Company Verification Queue</h2>
                <p className="panel-card__subtitle">Monitor verified, pending, and suspended employer accounts</p>
              </div>
              <Link to="/admin/companies" className="btn btn--primary btn--sm">
                Manage Companies
              </Link>
            </div>

            <div style={{ marginBottom: 14 }}>
              <FilterBar
                searchValue={companySearch}
                onSearchChange={setCompanySearch}
                searchPlaceholder="Search companies by name, industry, or location..."
                filters={[
                  {
                    name: 'companyStatus',
                    label: 'Filter companies by verification status',
                    value: companyStatus,
                    onChange: setCompanyStatus,
                    options: [
                      { value: 'ALL', label: 'All Statuses' },
                      { value: 'VERIFIED', label: 'Verified' },
                      { value: 'PENDING', label: 'Pending' },
                      { value: 'SUSPENDED', label: 'Suspended' },
                    ],
                  },
                ]}
                onReset={() => {
                  setCompanySearch('');
                  setCompanyStatus('ALL');
                }}
              />
            </div>

            <DataTable
              columns={columns}
              rows={filteredCompanies}
              loading={false}
              emptyTitle="No matching companies"
              emptyDescription="Try clearing the company search or verification status filter."
            />
          </section>
        </>
      )}
    </AdminLayout>
  );
}
