import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('uh_token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
};

export const userAPI = {
  getDashboard: () => api.get('/user/dashboard'),
  updateProfile: (data) => api.put('/user/profile', data),
  changePassword: (data) => api.put('/user/password', data),
  toggleFavourite: (slug) => api.post(`/user/favourites/${slug}`),
};

export const toolsAPI = {
  getConfig: () => api.get('/tools/config'),
  logUsage: (payload) => api.post('/tools/usage', payload),
};

export const adminAPI = {
  getOverview: () => api.get('/admin/overview'),
  listUsers: (search = '') => api.get('/admin/users', { params: { search } }),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  listTools: () => api.get('/admin/tools'),
  updateTool: (slug, data) => api.patch(`/admin/tools/${slug}`, data),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
  listMessages: () => api.get('/admin/messages'),
};

export const processingAPI = {
  processImage: (formData) =>
    api.post('/images/process', formData, {
      responseType: 'blob',
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getImageMetadata: (formData) =>
    api.post('/images/metadata', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  mergePdfs: (formData) =>
    api.post('/pdf/merge', formData, {
      responseType: 'blob',
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  optimizePdf: (formData) =>
    api.post('/pdf/optimize', formData, {
      responseType: 'blob',
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const contactAPI = {
  submit: (data) => api.post('/contact', data),
};

export default api;
