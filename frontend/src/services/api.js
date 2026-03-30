import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      // Don't clear auth for login/register attempts - those 401s are expected
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Don't redirect - let AuthContext handle the state change
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
  logout: () => api.post('/api/auth/logout'),
};

export const iouAPI = {
  list: () => api.get('/api/ious'),
  create: (data) => api.post('/api/ious', data),
  get: (id) => api.get(`/api/ious/${id}`),
  transfer: (id, data) => api.post(`/api/ious/${id}/transfer`, data),
  repay: (id) => api.post(`/api/ious/${id}/repay`),
};

export const userAPI = {
  list: () => api.get('/api/users'),
  search: (q) => api.get(`/api/users/search?q=${q}`),
  get: (id) => api.get(`/api/users/${id}`),
  parties: () => api.get('/api/users/parties/all'),
};

export const systemAPI = {
  health: () => api.get('/health'),
  testCanton: () => api.get('/api/test-canton'),
  apiInfo: () => api.get('/api'),
};

export default api;
