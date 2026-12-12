import LoginFormCard from '../../components/portal/LoginFormCard';

export default function AdminLoginPage() {
  return (
    <LoginFormCard
      role="ADMIN"
      title="Administrator Sign In"
      subtitle="Access platform moderation, company verification, and operational analytics."
      asideTitle="Platform Governance & Insights"
      asidePoints={[
        'Verify employer organizations and recruiter accounts',
        'Moderate job listings and application pipelines',
        'Monitor real-time platform growth statistics',
      ]}
      dashboardPath="/admin/dashboard"
    />
  );
}
