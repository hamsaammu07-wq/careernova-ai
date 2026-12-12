import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { adminService } from '../../services/adminService';

export default function ManageApplicationsAdminPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    adminService
      .getApplications()
      .then((list) => {
        if (!active) return;
        setApplications(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load applications ledger.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || a.name.toLowerCase().includes(q) || a.appliedJobTitle.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const columns = [
    { key: 'applicationId', header: 'Application ID' },
    { key: 'name', header: 'Candidate', render: (row) => <strong>{row.name}</strong> },
    { key: 'appliedJobTitle', header: 'Job Role' },
    {
      key: 'appliedDate',
      header: 'Submitted',
      render: (row) => (row.appliedDate ? String(row.appliedDate).slice(0, 10) : '—'),
    },
    {
      key: 'aiMatchScore',
      header: 'AI Score',
      render: (row) => <span className="status-badge status-badge--blue">{row.aiMatchScore}%</span>,
    },
    { key: 'status', header: 'Stage', render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <AdminLayout
      pageTitle="Manage Applications"
      pageSubtitle="Inspect platform-wide job application activity and AI match distributions."
    >
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search candidate or job title..."
        filters={[
          {
            name: 'status',
            label: 'Filter by stage',
            value: statusFilter,
            onChange: setStatusFilter,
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
          setSearch('');
          setStatusFilter('ALL');
        }}
      />

      <div className="panel-card">
        <DataTable columns={columns} rows={filtered} rowKey="applicationId" loading={loading} />
      </div>
    </AdminLayout>
  );
}
