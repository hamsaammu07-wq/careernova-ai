import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CandidateLayout from '../../layouts/CandidateLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';

export default function AppliedJobsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    candidateService
      .getApplications()
      .then((list) => {
        if (!active) return;
        setApplications(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load your applications.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        app.jobTitle.toLowerCase().includes(q) ||
        app.company.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const columns = [
    {
      key: 'jobTitle',
      header: 'Job Title',
      render: (row) => (
        <Link to={`/candidate/jobs/${row.jobId}`} style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}>
          {row.jobTitle}
        </Link>
      ),
    },
    { key: 'company', header: 'Company' },
    { key: 'location', header: 'Location' },
    {
      key: 'appliedDate',
      header: 'Applied Date',
      render: (row) => (row.appliedDate ? String(row.appliedDate).slice(0, 10) : '—'),
    },
    {
      key: 'aiMatchScore',
      header: 'AI Fit',
      render: (row) => <span className="status-badge status-badge--blue">{row.aiMatchScore}%</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Timeline',
      render: () => (
        <Link to="/candidate/applications" className="btn btn--secondary btn--sm">
          Track
        </Link>
      ),
    },
  ];

  return (
    <CandidateLayout
      pageTitle="Applied Jobs"
      pageSubtitle="View every position you have applied to and its current evaluation stage."
    >
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search applied role or company..."
        filters={[
          {
            name: 'status',
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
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
          setSearch('');
          setStatusFilter('ALL');
        }}
      />

      <div className="panel-card">
        <DataTable columns={columns} rows={filtered} loading={loading} />
      </div>
    </CandidateLayout>
  );
}
