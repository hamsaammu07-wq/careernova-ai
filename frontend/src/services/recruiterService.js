import apiClient, { unwrapData, unwrapPageContent } from './apiClient';

export const recruiterService = {
  async getDashboard() {
    const response = await apiClient.get('/recruiter/dashboard');
    return unwrapData(response);
  },

  async getProfile() {
    const response = await apiClient.get('/recruiter/profile');
    return unwrapData(response);
  },

  async updateProfile(payload) {
    const response = await apiClient.put('/recruiter/profile', payload);
    return unwrapData(response);
  },

  async getCompanyProfile() {
    const response = await apiClient.get('/recruiter/company');
    return unwrapData(response);
  },

  async updateCompanyProfile(payload) {
    const response = await apiClient.put('/recruiter/company', payload);
    return unwrapData(response);
  },

  async getRecruiterJobs() {
    const response = await apiClient.get('/recruiter/jobs');
    return unwrapPageContent(response);
  },

  async getApplicants(jobId) {
    const url = jobId ? `/recruiter/jobs/${jobId}/applicants` : '/recruiter/applicants';
    const response = await apiClient.get(url);
    return unwrapPageContent(response);
  },

  async getCandidateById(id) {
    const response = await apiClient.get(`/recruiter/candidates/${id}`);
    return unwrapData(response);
  },

  async updateApplicationStatus(applicationId, status, note = '') {
    const response = await apiClient.patch(`/recruiter/applications/${applicationId}/status`, {
      status,
      note,
    });
    return unwrapData(response);
  },
};
