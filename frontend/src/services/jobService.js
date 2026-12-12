import apiClient, { unwrapData, unwrapPageContent } from './apiClient';

export const jobService = {
  async getJobs(filters = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'ALL')
    );
    const response = await apiClient.get('/jobs', { params: cleanParams });
    return unwrapPageContent(response);
  },

  async getJobById(id) {
    const response = await apiClient.get(`/jobs/${id}`);
    return unwrapData(response);
  },

  async getCompanies(filters = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'ALL')
    );
    const response = await apiClient.get('/companies', { params: cleanParams });
    return unwrapPageContent(response);
  },

  async createJob(payload) {
    const response = await apiClient.post('/recruiter/jobs', payload);
    return unwrapData(response);
  },

  async updateJob(id, payload) {
    const response = await apiClient.put(`/recruiter/jobs/${id}`, payload);
    return unwrapData(response);
  },

  async deleteJob(id) {
    const response = await apiClient.delete(`/recruiter/jobs/${id}`);
    return unwrapData(response);
  },
};
