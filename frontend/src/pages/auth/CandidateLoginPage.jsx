import LoginFormCard from '../../components/portal/LoginFormCard';

export default function CandidateLoginPage() {
  return (
    <LoginFormCard
      role="CANDIDATE"
      title="Candidate Sign In"
      subtitle="Access your personalized job matches, AI resume analyzer, and application tracker."
      asideTitle="Build Your Career Momentum"
      asidePoints={[
        'AI-scored job recommendations aligned to your skills',
        'Real-time application stage tracking & notifications',
        'Actionable resume diagnostics and skill gap plans',
      ]}
      dashboardPath="/candidate/dashboard"
      registerPath="/candidate/register"
      registerLabel="Create Candidate Account"
    />
  );
}
