import DashboardLayout from '../components/portal/DashboardLayout';
import { ADMIN_NAV } from '../components/portal/portalNavigation';

export default function AdminLayout({ pageTitle, pageSubtitle, children }) {
  return (
    <DashboardLayout
      roleLabel="Admin"
      navGroups={ADMIN_NAV}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      defaultUserName="Vikram Rao"
    >
      {children}
    </DashboardLayout>
  );
}
