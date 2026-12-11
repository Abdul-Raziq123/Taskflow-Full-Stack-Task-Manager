import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // send the HTTP-only session cookie
  timeout: 15000,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

// Request interceptor: the JWT lives in an HTTP-only cookie, so nothing is attached manually.
// We just guarantee JSON bodies are labelled as such (the API only accepts application/json).
api.interceptors.request.use((config) => {
  if (config.data && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/me'];

// Response interceptor: an expired/invalid session anywhere else logs the user out globally.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || '';
    const isAuthCall = AUTH_PATHS.some((p) => url.startsWith(p));
    if (error.response?.status === 401 && !isAuthCall) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  if (error.response) {
    const data = error.response.data;
    if (Array.isArray(data?.details) && data.details.length) {
      return data.details
        .map((d) => (d.field ? `${d.field}: ${d.message}` : d.message))
        .join('. ');
    }
    return data?.error || `Request failed (${error.response.status})`;
  }
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  return 'Network error. Check your connection.';
}
