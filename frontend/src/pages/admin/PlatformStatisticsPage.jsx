import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/portal/StatCard';
import { ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { adminService } from '../../services/adminService';

export default function PlatformStatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    adminService
      .getStatistics()
      .then((data) => {
        if (!active) return;
        setStats(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load platform statistics.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AdminLayout
      pageTitle="Platform Statistics"
      pageSubtitle="Live hiring volume, AI feature adoption, and directory totals from the database."
    >
      <ErrorBanner message={error} />

      {loading || !stats ? (
        <LoadingState message="Loading platform statistics..." />
      ) : (
        <div className="portal-stats-grid">
          <StatCard label="Candidates" value={stats.totalCandidates.toLocaleString()} trend="Registered accounts" icon="Users" />
          <StatCard label="Verified Companies" value={stats.verifiedCompanies.toLocaleString()} trend={`${stats.totalRecruiters} recruiters`} icon="Building2" />
          <StatCard label="Active Jobs" value={stats.activeJobs.toLocaleString()} trend="Open requisitions" icon="Briefcase" />
          <StatCard label="Applications / AI" value={stats.totalApplications.toLocaleString()} trend={`${stats.aiAnalysesRun.toLocaleString()} AI resume analyses`} icon="Sparkles" />
        </div>
      )}
    </AdminLayout>
  );
}
