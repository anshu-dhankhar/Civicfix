import axios from 'axios';

const API = axios.create({ 
  baseURL: import.meta.env.VITE_API_URL || '/api' 
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('civicfix_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Issues
export const getIssues = (params) => API.get('/issues', { params });
export const getMapIssues = (params) => API.get('/issues/map', { params });
export const getNearbyIssues = (params) => API.get('/issues/nearby', { params });
export const getIssueStats = () => API.get('/issues/stats');
export const getMyIssues = () => API.get('/issues/my');
export const getIssue = (id) => API.get(`/issues/${id}`);
export const createIssue = (formData) =>
  API.post('/issues', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const upvoteIssue = (id) => API.post(`/issues/${id}/upvote`);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Authority
export const getAuthorityIssues = (params) => API.get('/authority/issues', { params });
export const updateIssueStatus = (id, formData) =>
  API.patch(`/authority/issues/${id}/status`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getNotifications = () => API.get('/authority/notifications');
export const markNotificationRead = (id) => API.patch(`/authority/notifications/${id}/read`);

export default API;
