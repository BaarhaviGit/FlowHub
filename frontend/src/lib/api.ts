import axios from 'axios';

const AUTH_KEYS = ['token', 'username', 'role'];

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') ?? sessionStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string = error.config?.url ?? '';

    // A failed login is a credential error, not an expired session.
    if (status === 401 && !url.includes('/auth/login')) {
      AUTH_KEYS.forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });

      if (window.location.pathname !== '/login') {
        window.location.assign('/login?expired=1');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
