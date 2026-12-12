import DashboardLayout from '../components/portal/DashboardLayout';
import { RECRUITER_NAV } from '../components/portal/portalNavigation';

export default function RecruiterLayout({ pageTitle, pageSubtitle, children }) {
  return (
    <DashboardLayout
      roleLabel="Recruiter"
      navGroups={RECRUITER_NAV}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      defaultUserName="Priya Menon"
    >
      {children}
    </DashboardLayout>
  );
}
