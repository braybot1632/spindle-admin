import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
  withCredentials: true,
  timeout: 30000,
});

// Attach token to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 and 503 missing credentials
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
    }
    // Credential guardrail — emit event for UI to display friendly dialog
    if (err.response?.status === 503 && err.response?.data?.error === 'missing_credentials') {
      window.dispatchEvent(new CustomEvent('missing-credentials', {
        detail: { missing: err.response.data.missing, message: err.response.data.message }
      }));
    }
    return Promise.reject(err);
  },
);

export default client;
