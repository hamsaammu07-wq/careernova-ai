import LoginFormCard from '../../components/portal/LoginFormCard';

export default function RecruiterLoginPage() {
  return (
    <LoginFormCard
      role="RECRUITER"
      title="Recruiter Sign In"
      subtitle="Manage active job postings, review AI-ranked applicants, and coordinate interviews."
      asideTitle="Hire Verified Talent Faster"
      asidePoints={[
        'Publish structured engineering and business openings',
        'Evaluate candidates with skill-fit breakdowns',
        'Streamlined shortlisting and interview status updates',
      ]}
      dashboardPath="/recruiter/dashboard"
      registerPath="/recruiter/register"
      registerLabel="Register Recruiter Account"
    />
  );
}
