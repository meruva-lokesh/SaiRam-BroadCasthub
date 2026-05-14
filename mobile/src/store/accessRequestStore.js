import { create } from 'zustand';
import * as api from '../services/api';

export const useAccessRequestStore = create((set, get) => ({
  requests: [],       // admin: pending requests from users
  myRequests: [],     // user: my own requests
  isLoading: false,
  error: null,

  // User: Send access request to admin
  createRequest: async (message) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/access-requests', { message });
      const newRequest = response.data.accessRequest;
      set(state => ({
        myRequests: [newRequest, ...state.myRequests],
        isLoading: false
      }));
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to send request';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  // User: Get my own requests
  fetchMyRequests: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/access-requests/mine');
      set({ myRequests: response.data.requests || [], isLoading: false });
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to fetch requests';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  // Admin: Get all pending requests
  fetchRequests: async (status = 'pending') => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/access-requests', { params: { status } });
      set({ requests: response.data.requests || [], isLoading: false });
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to fetch requests';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  // Admin: Approve request and assign to group
  approveRequest: async (requestId, groupId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/access-requests/${requestId}/approve`, {
        group_id: groupId
      });
      set(state => ({
        requests: state.requests.filter(r => r._id !== requestId),
        isLoading: false
      }));
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to approve request';
      set({ error: msg, isLoading: false });
      return null;
    }
  },

  // Admin: Reject request with reason
  rejectRequest: async (requestId, reason) => {
    set({ isLoading: true, error: null });
    try {
      await api.put(`/access-requests/${requestId}/reject`, { reason });
      set(state => ({
        requests: state.requests.filter(r => r._id !== requestId),
        isLoading: false
      }));
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to reject request';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  clearError: () => set({ error: null })
}));
