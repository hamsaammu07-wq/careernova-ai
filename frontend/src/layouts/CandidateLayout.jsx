import DashboardLayout from '../components/portal/DashboardLayout';
import { CANDIDATE_NAV } from '../components/portal/portalNavigation';

export default function CandidateLayout({ pageTitle, pageSubtitle, children }) {
  return (
    <DashboardLayout
      roleLabel="Candidate"
      navGroups={CANDIDATE_NAV}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      defaultUserName="Aarav Sharma"
    >
      {children}
    </DashboardLayout>
  );
}
