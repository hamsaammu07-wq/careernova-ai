import axios from 'axios';

const AUTH_STORAGE_KEY = 'careernova_auth';
const UNAUTHORIZED_EVENT = 'careernova:unauthorized';

function resolveApiBaseUrl() {
  const configured = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!configured) {
    return '/api';
  }
  return configured.endsWith('/api') ? configured : `${configured}/api`;
}

const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

apiClient.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    }
  } catch {
    // Ignore malformed storage entries
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || '');
    const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  }
);

export function unwrapData(response) {
  return response?.data?.data ?? response?.data;
}

export function unwrapPageContent(response) {
  const payload = unwrapData(response);
  if (Array.isArray(payload)) {
    return payload;
  }
  return Array.isArray(payload?.content) ? payload.content : [];
}

export function getApiErrorMessage(error, fallback = 'Unable to complete request.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export { AUTH_STORAGE_KEY, UNAUTHORIZED_EVENT };
export default apiClient;
