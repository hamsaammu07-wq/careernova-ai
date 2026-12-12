import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export default function ManageCompaniesPage() {
  const [companies, setCompanies] = useState([]);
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
      .getCompanies()
      .then((list) => {
        if (!active) return;
        setCompanies(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load companies.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [companies, search, statusFilter]);

  const updateVerification = async (id, status) => {
    try {
      const updated = await adminService.updateCompanyStatus(id, status);
      setCompanies((prev) => prev.map((c) => (c.id === id ? updated : c)));
      showSuccess(`Company verification set to ${status}.`);
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to update company status.'));
    }
  };

  const columns = [
    { key: 'name', header: 'Organization', render: (row) => <strong>{row.name}</strong> },
    { key: 'industry', header: 'Industry' },
    { key: 'location', header: 'Headquarters' },
    { key: 'openRoles', header: 'Open Roles' },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      header: 'Verification',
      render: (row) => (
        <div style={{ display: 'flex', gap: 8 }}>
          {row.status !== 'VERIFIED' && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => updateVerification(row.id, 'VERIFIED')}
            >
              Approve
            </button>
          )}
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() =>
              updateVerification(row.id, row.status === 'SUSPENDED' ? 'VERIFIED' : 'SUSPENDED')
            }
          >
            {row.status === 'SUSPENDED' ? 'Re-enable' : 'Suspend'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      pageTitle="Manage Companies"
      pageSubtitle="Verify employer organizations before their listings go live."
    >
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search company or industry..."
        filters={[
          {
            name: 'status',
            label: 'Filter by verification status',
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
