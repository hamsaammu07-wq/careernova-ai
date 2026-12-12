import apiClient, { unwrapData, unwrapPageContent } from './apiClient';

export const candidateService = {
  async getDashboard() {
    const response = await apiClient.get('/candidate/dashboard');
    return unwrapData(response);
  },

  async getProfile() {
    const response = await apiClient.get('/candidate/profile');
    return unwrapData(response);
  },

  async updateProfile(payload) {
    const response = await apiClient.put('/candidate/profile', payload);
    return unwrapData(response);
  },

  async updatePreferences(payload) {
    const response = await apiClient.put('/candidate/settings/preferences', payload);
    return unwrapData(response);
  },

  async changePassword(payload) {
    const response = await apiClient.put('/candidate/settings/password', payload);
    return unwrapData(response);
  },

  async getApplications(params = {}) {
    const response = await apiClient.get('/candidate/applications', { params });
    return unwrapPageContent(response);
  },

  async applyToJob(jobId, payload = {}) {
    const response = await apiClient.post(`/candidate/jobs/${jobId}/apply`, payload);
    return unwrapData(response);
  },

  async getSavedJobs() {
    const response = await apiClient.get('/candidate/saved-jobs');
    return unwrapPageContent(response);
  },

  async saveJob(jobId) {
    const response = await apiClient.post(`/candidate/saved-jobs/${jobId}`);
    return unwrapData(response);
  },

  async removeSavedJob(jobId) {
    const response = await apiClient.delete(`/candidate/saved-jobs/${jobId}`);
    return unwrapData(response);
  },

  async uploadResume(file) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post('/candidate/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrapData(response);
  },

  async getResumes() {
    const response = await apiClient.get('/candidate/resumes');
    return unwrapData(response) || [];
  },

  async getResumeAnalysis() {
    const response = await apiClient.get('/candidate/ai/resume-analysis');
    return unwrapData(response);
  },

  async getResumeImprovements() {
    const response = await apiClient.get('/candidate/ai/resume-improvements');
    return unwrapData(response);
  },

  async getSkillGapAnalysis(targetRole) {
    const response = await apiClient.get('/candidate/ai/skill-gap', {
      params: targetRole ? { targetRole } : {},
    });
    return unwrapData(response) || [];
  },

  async getRecommendations(limit = 12) {
    const response = await apiClient.get('/candidate/ai/recommendations', { params: { limit } });
    return unwrapData(response) || [];
  },

  async getNotifications() {
    const response = await apiClient.get('/candidate/notifications');
    return unwrapPageContent(response);
  },

  async markNotificationRead(id) {
    const response = await apiClient.patch(`/candidate/notifications/${id}/read`);
    return unwrapData(response);
  },

  async markAllNotificationsRead() {
    const response = await apiClient.patch('/candidate/notifications/read-all');
    return unwrapData(response);
  },
};
