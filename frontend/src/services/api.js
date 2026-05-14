import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const clearStoredAuth = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
};

// Handle 401/403 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const authExpired = status === 401 || (status === 403 && message === 'Invalid token');

    if (authExpired) {
      clearStoredAuth();
      if (!['/', '/login', '/register', '/forgot-password', '/pending-approval'].includes(window.location.pathname)) {
        window.location.replace('/login');
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ───────────────────────────────────────────────────────────────
export const authService = {
  registerAdmin: (data) => api.post('/auth/admin/register', data),
  registerUser: (data) => api.post('/auth/user/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),

  // Active users (admin)
  getUsers: () => api.get('/auth/users'),

  // Pending users (admin)
  getPendingUsers: () => api.get('/auth/users/pending'),
  approveUser: (userId) => api.put(`/auth/users/${userId}/approve`),

  // Forgot password flow
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

// ── Groups ─────────────────────────────────────────────────────────────
export const groupService = {
  createGroup: (data) => api.post('/groups', data),
  getGroups: () => api.get('/groups'),
  getGroup: (id) => api.get(`/groups/${id}`),
  updateGroup: (id, data) => api.put(`/groups/${id}`, data),
  deleteGroup: (id) => api.delete(`/groups/${id}`),
  getMembers: (id) => api.get(`/groups/${id}/members`),
  addMember: (id, data) => api.post(`/groups/${id}/members`, data),
  removeMember: (id, data) => api.delete(`/groups/${id}/members`, { data }),
};

// ── Messages ───────────────────────────────────────────────────────────
export const messageService = {
  sendBroadcast: (data) => api.post('/messages/broadcast', data),
  sendSelective: (data) => api.post('/messages/selective', data),
  getGroupMessages: (groupId, params) =>
    api.get(`/messages/group/${groupId}`, { params }),
  sendGroupMessage: (groupId, data) =>
    api.post(`/messages/group/${groupId}/send`, data),
  sendGroupMessageWithFile: (groupId, formData) =>
    api.post(`/messages/group/${groupId}/send`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getUserMessages: (params) => api.get('/messages/user/messages', { params }),
  getDeliveryStatus: (id) => api.get(`/messages/${id}/delivery-status`),
  markAsRead: (id) => api.put(`/messages/${id}/read`),
  deleteMessage: (id) => api.delete(`/messages/${id}`),
};

// ── Notifications ──────────────────────────────────────────────────────
export const notificationService = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// ── Access Requests ────────────────────────────────────────────────────
export const accessRequestService = {
  create: (data) => api.post('/access-requests', data),
  getMine: () => api.get('/access-requests/mine'),
  getAll: (params) => api.get('/access-requests', { params }),
  approve: (id, data) => api.put(`/access-requests/${id}/approve`, data),
  reject: (id, data) => api.put(`/access-requests/${id}/reject`, data),
};

export default api;
