import { HashRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/portal/ProtectedRoute';
import AiChatbotWidget from './components/common/AiChatbotWidget';
import HomePage from './pages/HomePage';

// Public pages
import CompaniesPage from './pages/public/CompaniesPage';
import CareerResourcesPage from './pages/public/CareerResourcesPage';
import AboutPage from './pages/public/AboutPage';
import NotFoundPage from './pages/public/NotFoundPage';

// Auth pages
import CandidateLoginPage from './pages/auth/CandidateLoginPage';
import CandidateRegisterPage from './pages/auth/CandidateRegisterPage';
import RecruiterLoginPage from './pages/auth/RecruiterLoginPage';
import RecruiterRegisterPage from './pages/auth/RecruiterRegisterPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';

// Candidate pages
import CandidateDashboardPage from './pages/candidate/CandidateDashboardPage';
import CandidateProfilePage from './pages/candidate/CandidateProfilePage';
import BrowseJobsPage from './pages/candidate/BrowseJobsPage';
import JobDetailsPage from './pages/candidate/JobDetailsPage';
import SavedJobsPage from './pages/candidate/SavedJobsPage';
import AppliedJobsPage from './pages/candidate/AppliedJobsPage';
import ApplicationTrackingPage from './pages/candidate/ApplicationTrackingPage';
import ResumeUploadPage from './pages/candidate/ResumeUploadPage';
import AiResumeAnalyzerPage from './pages/candidate/AiResumeAnalyzerPage';
import SkillGapAnalysisPage from './pages/candidate/SkillGapAnalysisPage';
import AiRecommendationsPage from './pages/candidate/AiRecommendationsPage';
import NotificationsPage from './pages/candidate/NotificationsPage';
import AccountSettingsPage from './pages/candidate/AccountSettingsPage';

// Recruiter pages
import RecruiterDashboardPage from './pages/recruiter/RecruiterDashboardPage';
import RecruiterProfilePage from './pages/recruiter/RecruiterProfilePage';
import CompanyProfilePage from './pages/recruiter/CompanyProfilePage';
import PostJobPage from './pages/recruiter/PostJobPage';
import ManageJobsPage from './pages/recruiter/ManageJobsPage';
import EditJobPage from './pages/recruiter/EditJobPage';
import ViewApplicantsPage from './pages/recruiter/ViewApplicantsPage';
import CandidateDetailsPage from './pages/recruiter/CandidateDetailsPage';
import ApplicationManagementPage from './pages/recruiter/ApplicationManagementPage';

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageCandidatesPage from './pages/admin/ManageCandidatesPage';
import ManageRecruitersPage from './pages/admin/ManageRecruitersPage';
import ManageCompaniesPage from './pages/admin/ManageCompaniesPage';
import ManageJobsAdminPage from './pages/admin/ManageJobsAdminPage';
import ManageApplicationsAdminPage from './pages/admin/ManageApplicationsAdminPage';
import PlatformStatisticsPage from './pages/admin/PlatformStatisticsPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public & Marketing Routes */}
      <Route
        path="/"
        element={
          <MainLayout>
            <HomePage />
          </MainLayout>
        }
      />
      <Route
        path="/jobs"
        element={
          <MainLayout>
            <BrowseJobsPage publicView />
          </MainLayout>
        }
      />
      <Route
        path="/jobs/:id"
        element={
          <MainLayout>
            <JobDetailsPage publicView />
          </MainLayout>
        }
      />
      <Route
        path="/companies"
        element={
          <MainLayout>
            <CompaniesPage />
          </MainLayout>
        }
      />
      <Route
        path="/resources"
        element={
          <MainLayout>
            <CareerResourcesPage />
          </MainLayout>
        }
      />
      <Route
        path="/about"
        element={
          <MainLayout>
            <AboutPage />
          </MainLayout>
        }
      />

      {/* Authentication Routes */}
      <Route
        path="/login"
        element={
          <MainLayout>
            <CandidateLoginPage />
          </MainLayout>
        }
      />
      <Route
        path="/register"
        element={
          <MainLayout>
            <CandidateRegisterPage />
          </MainLayout>
        }
      />
      <Route
        path="/candidate/login"
        element={
          <MainLayout>
            <CandidateLoginPage />
          </MainLayout>
        }
      />
      <Route
        path="/candidate/register"
        element={
          <MainLayout>
            <CandidateRegisterPage />
          </MainLayout>
        }
      />
      <Route
        path="/recruiter/login"
        element={
          <MainLayout>
            <RecruiterLoginPage />
          </MainLayout>
        }
      />
      <Route
        path="/recruiter/register"
        element={
          <MainLayout>
            <RecruiterRegisterPage />
          </MainLayout>
        }
      />
      <Route
        path="/admin/login"
        element={
          <MainLayout>
            <AdminLoginPage />
          </MainLayout>
        }
      />

      {/* Protected Candidate Portal Routes */}
      <Route
        path="/candidate/dashboard"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <CandidateDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/profile"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <CandidateProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/jobs"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <BrowseJobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/jobs/:id"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <JobDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/saved-jobs"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <SavedJobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/applied-jobs"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <AppliedJobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/applications"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <ApplicationTrackingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/resume-upload"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <ResumeUploadPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/ai-resume-analyzer"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <AiResumeAnalyzerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/skill-gap"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <SkillGapAnalysisPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/ai-recommendations"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <AiRecommendationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/notifications"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <NotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/settings"
        element={
          <ProtectedRoute allowedRoles={['CANDIDATE']} redirectTo="/candidate/login">
            <AccountSettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Recruiter Portal Routes */}
      <Route
        path="/recruiter/dashboard"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <RecruiterDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/profile"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <RecruiterProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/company"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <CompanyProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/jobs/new"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <PostJobPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/jobs"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <ManageJobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/jobs/:id/edit"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <EditJobPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/applicants"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <ViewApplicantsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/jobs/:jobId/applicants"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <ViewApplicantsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/candidates/:id"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <CandidateDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/applications"
        element={
          <ProtectedRoute allowedRoles={['RECRUITER']} redirectTo="/recruiter/login">
            <ApplicationManagementPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Admin Portal Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/candidates"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">
            <ManageCandidatesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/recruiters"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">
            <ManageRecruitersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/companies"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">
            <ManageCompaniesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/jobs"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">
            <ManageJobsAdminPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/applications"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">
            <ManageApplicationsAdminPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/statistics"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">
            <PlatformStatisticsPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route
        path="*"
        element={
          <MainLayout>
            <NotFoundPage />
          </MainLayout>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppRoutes />
      <AiChatbotWidget />
    </HashRouter>
  );
}
