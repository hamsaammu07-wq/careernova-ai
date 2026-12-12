import { authService } from './authService';
import { jobService } from './jobService';
import { candidateService } from './candidateService';
import { recruiterService } from './recruiterService';
import { adminService } from './adminService';
import { chatbotService } from './chatbotService';
import apiClient, { unwrapData } from './apiClient';

/**
 * Centralized API service facade for CareerNova AI.
 */
export const apiService = {
  async checkHealth() {
    const response = await apiClient.get('/health');
    return unwrapData(response);
  },
  auth: authService,
  jobs: jobService,
  candidate: candidateService,
  recruiter: recruiterService,
  admin: adminService,
  chatbot: chatbotService,
};

export default apiService;
