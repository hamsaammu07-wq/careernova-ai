import apiClient, { unwrapData } from './apiClient';

export const chatbotService = {
  async sendMessage(message, history = []) {
    const response = await apiClient.post('/ai/chat', {
      message,
      history: history.slice(-10).map((item) => ({
        role: item.role,
        content: item.content,
      })),
    });
    return unwrapData(response);
  },
};
