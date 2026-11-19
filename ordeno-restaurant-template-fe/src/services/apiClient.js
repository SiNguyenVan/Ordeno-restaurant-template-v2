import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Instance Axios cấu hình sẵn baseURL, timeout và Interceptor
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/**
 * Request Interceptor:
 * - Tự động đính kèm Bearer token (nếu có)
 * - Log chi tiết request khi ở chế độ Development
 */
apiClient.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token') ||
      localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (import.meta.env.DEV) {
      console.log(`🚀 [Axios Request] ${config.method?.toUpperCase()} => ${config.baseURL}${config.url}`, {
        params: config.params,
        data: config.data,
      });
    }

    return config;
  },
  (error) => {
    console.error('❌ [Axios Request Error]:', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor:
 * - Trả về trực tiếp response.data
 * - Bắt lỗi và throw trực tiếp message từ Backend trả về
 */
apiClient.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.log(`✅ [Axios Response] ${response.config.method?.toUpperCase()} => ${response.config.url}:`, response.data);
    }
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        localStorage.removeItem('token');
        localStorage.removeItem('ordeno_admin_user');
        window.location.href = '/admin/login';
      }
    }
    const message = error.response?.data?.message || error.message || 'Đã có lỗi xảy ra!';
    console.error('❌ [Axios Response Error]:', message);
    throw message;
  }
);

export default apiClient;
