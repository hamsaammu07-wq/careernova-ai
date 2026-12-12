import apiClient from './apiClient';

function unwrap(response) {
  return response?.data?.data ?? response?.data;
}

export const authService = {
  async login(role, credentials) {
    const endpoint = role ? `/auth/${role.toLowerCase()}/login` : '/auth/login';
    const response = await apiClient.post(endpoint, credentials);
    return unwrap(response);
  },

  async register(role, payload) {
    const response = await apiClient.post('/auth/register', {
      role,
      ...payload,
    });
    return unwrap(response);
  },

  async logout() {
    await apiClient.post('/auth/logout');
  },

  async fetchCurrentUser() {
    const response = await apiClient.get('/auth/me');
    return unwrap(response);
  },
};
