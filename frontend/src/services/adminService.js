import apiClient, { unwrapData, unwrapPageContent } from './apiClient';

export const adminService = {
  async getDashboard() {
    const response = await apiClient.get('/admin/dashboard');
    return unwrapData(response);
  },

  async getStatistics() {
    const response = await apiClient.get('/admin/statistics');
    return unwrapData(response);
  },

  async getCandidates() {
    const response = await apiClient.get('/admin/candidates');
    return unwrapPageContent(response);
  },

  async updateCandidateStatus(id, status) {
    const response = await apiClient.patch(`/admin/candidates/${id}/status`, { status });
    return unwrapData(response);
  },

  async getRecruiters() {
    const response = await apiClient.get('/admin/recruiters');
    return unwrapPageContent(response);
  },

  async updateRecruiterStatus(id, status) {
    const response = await apiClient.patch(`/admin/recruiters/${id}/status`, { status });
    return unwrapData(response);
  },

  async getCompanies() {
    const response = await apiClient.get('/admin/companies');
    return unwrapPageContent(response);
  },

  async updateCompanyStatus(id, status) {
    const response = await apiClient.patch(`/admin/companies/${id}/status`, { status });
    return unwrapData(response);
  },

  async getJobs() {
    const response = await apiClient.get('/admin/jobs');
    return unwrapPageContent(response);
  },

  async updateJobStatus(id, status) {
    const response = await apiClient.patch(`/admin/jobs/${id}/status`, null, {
      params: { status },
    });
    return unwrapData(response);
  },

  async getApplications() {
    const response = await apiClient.get('/admin/applications');
    return unwrapPageContent(response);
  },
};
