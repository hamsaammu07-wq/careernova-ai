import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, PlusCircle, Trash2, Users } from 'lucide-react';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { recruiterService } from '../../services/recruiterService';
import { jobService } from '../../services/jobService';
import { useToast } from '../../context/ToastContext';

export default function ManageJobsPage() {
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
    recruiterService
      .getRecruiterJobs()
      .then((list) => {
        if (!active) return;
        setJobs(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load posted jobs.'));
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
        !q || job.title.toLowerCase().includes(q) || job.location.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || job.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  const handleCloseOrDelete = async (job) => {
    try {
      await jobService.deleteJob(job.id);
      setJobs((prev) => prev.filter((item) => item.id !== job.id));
      showSuccess(`Removed "${job.title}".`);
    } catch (err) {
      showError(getApiErrorMessage(err, `Failed to delete "${job.title}".`));
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Job Title',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}>{row.title}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--cn-slate-500)' }}>{row.location}</div>
        </div>
      ),
    },
    { key: 'workMode', header: 'Mode' },
    { key: 'applicantsCount', header: 'Applicants' },
    {
      key: 'postedDate',
      header: 'Posted',
      render: (row) => (row.postedDate ? String(row.postedDate).slice(0, 10) : '—'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to={`/recruiter/jobs/${row.id}/applicants`} className="btn btn--secondary btn--sm">
            <Users size={14} aria-hidden="true" />
            <span>Applicants</span>
          </Link>
          <Link to={`/recruiter/jobs/${row.id}/edit`} className="btn btn--secondary btn--sm">
            <Edit3 size={14} aria-hidden="true" />
            <span>Edit</span>
          </Link>
          <button
            type="button"
            className="btn btn--danger btn--sm"
            onClick={() => handleCloseOrDelete(row)}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <RecruiterLayout
      pageTitle="Manage Jobs"
      pageSubtitle="Edit active requisitions, inspect applicants, or remove filled roles."
    >
      <ErrorBanner message={error} />

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <FilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search job title or location..."
            filters={[
              {
                name: 'status',
                label: 'Filter by status',
                value: statusFilter,
                onChange: setStatusFilter,
                options: [
                  { value: 'ALL', label: 'All Statuses' },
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
        </div>
        <Link to="/recruiter/jobs/new" className="btn btn--primary">
          <PlusCircle size={16} aria-hidden="true" />
          <span>Post New Job</span>
        </Link>
      </div>

      <div className="panel-card">
        <DataTable columns={columns} rows={filtered} loading={loading} />
      </div>
    </RecruiterLayout>
  );
}
