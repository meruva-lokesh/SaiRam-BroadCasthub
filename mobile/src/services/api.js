import axios from 'axios';
import { API_URL } from '../config';

const client = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common['Authorization'];
  }
};

client.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      setAuthToken(null);
    }
    return Promise.reject(error);
  }
);

export const get    = (url, config = {}) => client.get(url, config);
export const post   = (url, data, config = {}) => client.post(url, data, config);
export const put    = (url, data, config = {}) => client.put(url, data, config);
export const patch  = (url, data, config = {}) => client.patch(url, data, config);
export const deleteReq = (url, config = {}) => client.delete(url, config);

// ── Typed service helpers used across stores & screens ─────────────────

// Auth
export const authAPI = {
  login: (data) => post('/auth/login', data),
  registerUser: (data) => post('/auth/user/register', data),
  registerAdmin: (data) => post('/auth/admin/register', data),
  getProfile: () => get('/auth/profile'),
  updateProfile: (data) => put('/auth/profile', data),
  getUsers: () => get('/auth/users'),
  getPendingUsers: () => get('/auth/users/pending'),
  approveUser: (userId) => put(`/auth/users/${userId}/approve`),
  forgotPassword: (data) => post('/auth/forgot-password', data),
  verifyOTP: (data) => post('/auth/verify-otp', data),
  resetPassword: (data) => post('/auth/reset-password', data),
};

// Messages
export const messageAPI = {
  sendGroupMessage: (groupId, data) => post(`/messages/group/${groupId}/send`, data),
  sendGroupMessageWithFile: (groupId, formData) =>
    post(`/messages/group/${groupId}/send`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getGroupMessages: (groupId, params) => get(`/messages/group/${groupId}`, { params }),
  getUserMessages: (params) => get('/messages/user/messages', { params }),
  markAsRead: (id) => put(`/messages/${id}/read`),
  deleteMessage: (id) => deleteReq(`/messages/${id}`),
};

export default client;
