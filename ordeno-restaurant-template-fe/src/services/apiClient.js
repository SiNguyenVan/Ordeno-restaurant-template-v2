import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function getStoredAdminToken() {
  return localStorage.getItem('token');
}

export function isJwtExpired(token) {
  if (!token || typeof token !== 'string') return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded));
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function clearAdminSessionAndRedirect() {
  localStorage.removeItem('token');
  localStorage.removeItem('ordeno_admin_user');
  window.dispatchEvent(new Event('ordeno:admin-unauthorized'));

  if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
    window.location.replace('/admin/login');
  }
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredAdminToken();
    const isAdminEndpoint = typeof config.url === 'string' && config.url.startsWith('/admin');

    if (isAdminEndpoint && (!token || isJwtExpired(token))) {
      clearAdminSessionAndRedirect();
      return Promise.reject(new axios.Cancel('Sesja wygasła. Zaloguj się ponownie.'));
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) {
      throw error.message || 'Sesja wygasła. Zaloguj się ponownie.';
    }

    const status = error.response?.status;
    const isAdminRequest = typeof error.config?.url === 'string' && error.config.url.startsWith('/admin');
    const onAdminPage = window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login';

    if ((status === 401 || status === 403) && (isAdminRequest || onAdminPage)) {
      clearAdminSessionAndRedirect();
    }

    const message = error.response?.data?.message || error.message || 'Wystąpił nieoczekiwany błąd!';
    throw message;
  }
);

export default apiClient;
