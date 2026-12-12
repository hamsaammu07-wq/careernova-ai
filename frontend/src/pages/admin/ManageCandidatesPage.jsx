import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export default function ManageCandidatesPage() {
  const [candidates, setCandidates] = useState([]);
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
      .getCandidates()
      .then((list) => {
        if (!active) return;
        setCandidates(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load candidate accounts.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return candidates.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || c.fullName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [candidates, search, statusFilter]);

  const toggleStatus = async (row) => {
    const nextStatus = row.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const updated = await adminService.updateCandidateStatus(row.id, nextStatus);
      setCandidates((prev) => prev.map((item) => (item.id === row.id ? updated : item)));
      showSuccess(`Candidate status updated to ${nextStatus}.`);
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to update candidate status.'));
    }
  };

  const columns = [
    { key: 'fullName', header: 'Candidate Name', render: (row) => <strong>{row.fullName}</strong> },
    { key: 'email', header: 'Email' },
    { key: 'location', header: 'Location' },
    {
      key: 'experienceYears',
      header: 'Experience',
      render: (row) => `${row.experienceYears ?? 0} yrs`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'Moderation',
      render: (row) => (
        <button
          type="button"
          className={`btn btn--sm ${row.status === 'ACTIVE' ? 'btn--danger' : 'btn--secondary'}`}
          onClick={() => toggleStatus(row)}
        >
          {row.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
        </button>
      ),
    },
  ];

  return (
    <AdminLayout
      pageTitle="Manage Candidates"
      pageSubtitle="Review registered candidate accounts and moderation status."
    >
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search candidate name or email..."
        filters={[
          {
            name: 'status',
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'ALL', label: 'All Accounts' },
              { value: 'ACTIVE', label: 'Active' },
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
