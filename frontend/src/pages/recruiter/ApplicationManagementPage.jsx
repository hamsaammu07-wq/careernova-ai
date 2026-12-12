import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import RecruiterLayout from '../../layouts/RecruiterLayout';
import DataTable from '../../components/portal/DataTable';
import FilterBar from '../../components/portal/FilterBar';
import StatusBadge from '../../components/portal/StatusBadge';
import { ErrorBanner } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';

const STAGE_OPTIONS = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'SELECTED', 'REJECTED'];

export default function ApplicationManagementPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    recruiterService
      .getApplicants()
      .then((list) => {
        if (!active) return;
        setApplications(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load applications.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((item) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.appliedJobTitle.toLowerCase().includes(q);
      const matchesStage = stageFilter === 'ALL' || item.status === stageFilter;
      return matchesSearch && matchesStage;
    });
  }, [applications, search, stageFilter]);

  const handleStageChange = async (row, nextStatus) => {
    try {
      await recruiterService.updateApplicationStatus(row.applicationId, nextStatus);
      setApplications((prev) =>
        prev.map((app) =>
          app.applicationId === row.applicationId ? { ...app, status: nextStatus } : app
        )
      );
      showSuccess(`${row.name} moved to ${nextStatus}.`);
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to update application status.'));
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Applicant',
      render: (row) => (
        <Link
          to={`/recruiter/candidates/${row.candidateId ?? row.id}`}
          style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}
        >
          {row.name}
        </Link>
      ),
    },
    { key: 'appliedJobTitle', header: 'Position' },
    {
      key: 'appliedDate',
      header: 'Submitted',
      render: (row) => (row.appliedDate ? String(row.appliedDate).slice(0, 10) : '—'),
    },
    {
      key: 'aiMatchScore',
      header: 'AI Match',
      render: (row) => <span className="status-badge status-badge--blue">{row.aiMatchScore}%</span>,
    },
    {
      key: 'status',
      header: 'Current Stage',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'update',
      header: 'Update Stage',
      render: (row) => (
        <select
          className="filter-bar__select"
          value={row.status}
          aria-label={`Update hiring stage for ${row.name}`}
          onChange={(e) => handleStageChange(row, e.target.value)}
        >
          {STAGE_OPTIONS.map((stage) => (
            <option key={stage} value={stage}>
              {stage}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <RecruiterLayout
      pageTitle="Application Management"
      pageSubtitle="Transition candidates cleanly across screening, shortlist, and selection stages."
    >
      <ErrorBanner message={error} />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search applicant or job title..."
        filters={[
          {
            name: 'stage',
            label: 'Filter by stage',
            value: stageFilter,
            onChange: setStageFilter,
            options: [
              { value: 'ALL', label: 'All Stages' },
              ...STAGE_OPTIONS.map((stage) => ({ value: stage, label: stage })),
            ],
          },
        ]}
        onReset={() => {
          setSearch('');
          setStageFilter('ALL');
        }}
      />

      <div className="panel-card">
        <DataTable columns={columns} rows={filtered} rowKey="applicationId" loading={loading} />
      </div>
    </RecruiterLayout>
  );
}
