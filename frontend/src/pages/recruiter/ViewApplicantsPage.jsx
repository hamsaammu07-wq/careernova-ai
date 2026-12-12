import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Eye } from 'lucide-react';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { recruiterService } from '../../services/recruiterService';

export default function ViewApplicantsPage() {
  const { jobId } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    recruiterService
      .getApplicants(jobId)
      .then((list) => {
        if (!active) return;
        setApplicants(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load applicants.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [jobId]);

  const filtered = useMemo(() => {
    return applicants.filter((item) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.appliedJobTitle.toLowerCase().includes(q) ||
        (item.skills || []).some((s) => s.toLowerCase().includes(q));
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applicants, search, statusFilter]);

  const columns = [
    {
      key: 'name',
      header: 'Candidate',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}>{row.name}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--cn-slate-500)' }}>{row.location}</div>
        </div>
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
    {
      key: 'actions',
      header: 'Profile',
      render: (row) => (
        <Link
          to={`/recruiter/candidates/${row.candidateId ?? row.id}`}
          className="btn btn--secondary btn--sm"
        >
          <Eye size={14} aria-hidden="true" />
          <span>Candidate Details</span>
        </Link>
      ),
    },
  ];

  return (
    <RecruiterLayout
      pageTitle="View Applicants"
      pageSubtitle={jobId ? `Applicants for job #${jobId}` : 'All candidates across active openings'}
    >
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search candidate name, role, or skill..."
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
    </RecruiterLayout>
  );
}
