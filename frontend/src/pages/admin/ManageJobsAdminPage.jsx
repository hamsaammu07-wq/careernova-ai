import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export default function ManageJobsAdminPage() {
  const [jobs, setJobs] = useState([]);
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
      .getJobs()
      .then((list) => {
        if (!active) return;
        setJobs(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load platform job listings.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return jobs.filter((job) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || job.title.toLowerCase().includes(q) || job.company.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || job.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  const toggleJobStatus = async (row) => {
    const nextStatus = row.status === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    try {
      const updated = await adminService.updateJobStatus(row.id, nextStatus);
      setJobs((prev) => prev.map((j) => (j.id === row.id ? updated : j)));
      showSuccess(`Job status updated to ${nextStatus}.`);
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to update job status.'));
    }
  };

  const columns = [
    { key: 'title', header: 'Job Title', render: (row) => <strong>{row.title}</strong> },
    { key: 'company', header: 'Company' },
    { key: 'location', header: 'Location' },
    { key: 'applicantsCount', header: 'Applicants' },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      header: 'Moderation',
      render: (row) => (
        <button
          type="button"
          className={`btn btn--sm ${row.status === 'ACTIVE' ? 'btn--danger' : 'btn--secondary'}`}
          onClick={() => toggleJobStatus(row)}
        >
          {row.status === 'ACTIVE' ? 'Close Listing' : 'Reopen'}
        </button>
      ),
    },
  ];

  return (
    <AdminLayout
      pageTitle="Manage Jobs"
      pageSubtitle="Audit job postings across all employers and moderate listings."
    >
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search job title or employer..."
        filters={[
          {
            name: 'status',
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'ALL', label: 'All Listings' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'CLOSED', label: 'Closed' },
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
