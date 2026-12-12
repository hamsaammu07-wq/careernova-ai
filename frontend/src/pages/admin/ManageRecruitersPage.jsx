import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export default function ManageRecruitersPage() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    adminService
      .getRecruiters()
      .then((list) => {
        if (!active) return;
        setRecruiters(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load recruiter accounts.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return recruiters.filter((r) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.company.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [recruiters, search, statusFilter]);

  const updateRecruiterStatus = async (id, nextStatus) => {
    try {
      const updated = await adminService.updateRecruiterStatus(id, nextStatus);
      setRecruiters((prev) => prev.map((r) => (r.id === id ? updated : r)));
      showSuccess(`Recruiter status updated to ${nextStatus}.`);
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to update recruiter status.'));
    }
  };

  const columns = [
    { key: 'name', header: 'Recruiter', render: (row) => <strong>{row.name}</strong> },
    { key: 'email', header: 'Work Email' },
    { key: 'company', header: 'Company' },
    { key: 'jobsPosted', header: 'Jobs Posted' },
    {
      key: 'joinedDate',
      header: 'Joined',
      render: (row) => (row.joinedDate ? String(row.joinedDate).slice(0, 10) : '—'),
    },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: 8 }}>
          {row.status !== 'VERIFIED' && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => updateRecruiterStatus(row.id, 'VERIFIED')}
            >
              Verify
            </button>
          )}
          <button
            type="button"
            className="btn btn--danger btn--sm"
            onClick={() =>
              updateRecruiterStatus(row.id, row.status === 'SUSPENDED' ? 'VERIFIED' : 'SUSPENDED')
            }
          >
            {row.status === 'SUSPENDED' ? 'Restore' : 'Suspend'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      pageTitle="Manage Recruiters"
      pageSubtitle="Approve new recruiter accounts and enforce employer verification standards."
    >
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search recruiter, email, or company..."
        filters={[
          {
            name: 'status',
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'ALL', label: 'All Statuses' },
              { value: 'VERIFIED', label: 'Verified' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'SUSPENDED', label: 'Suspended' },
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
    </AdminLayout>
  );
}
