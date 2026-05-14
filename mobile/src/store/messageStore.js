import { create } from 'zustand';
import * as api from '../services/api';

export const useGroupStore = create((set, get) => ({
  groups: [],
  selectedGroup: null,
  isLoading: false,
  error: null,

  fetchGroups: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/groups');
      set({ groups: response.data.groups || [], isLoading: false });
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch groups';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  createGroup: async (name, description, members) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/groups', {
        name,
        description,
        member_ids: members
      });
      const newGroup = response.data.group;
      set(state => ({
        groups: [...state.groups, newGroup],
        isLoading: false
      }));
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create group';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  addGroupMembers: async (groupId, userIds) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post(`/groups/${groupId}/members`, {
        user_ids: userIds
      });
      set(state => ({
        groups: state.groups.map(g =>
          g._id === groupId ? response.data.group : g
        ),
        isLoading: false
      }));
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add members';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  removeGroupMember: async (groupId, userId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.deleteReq(`/groups/${groupId}/members`, {
        data: { user_id: userId }
      });
      set(state => ({
        groups: state.groups.map(g =>
          g._id === groupId ? response.data.group : g
        ),
        isLoading: false
      }));
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove member';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  selectGroup: (group) => set({ selectedGroup: group }),

  clearError: () => set({ error: null })
}));

export const useMessageStore = create((set, get) => ({
  messages: [],
  selectedMessage: null,
  isLoading: false,
  error: null,

  // Fetch messages for a specific group (used by admin & user chat screens)
  fetchGroupMessages: async (groupId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/messages/group/${groupId}`, {
        params: { limit: 200, offset: 0 }
      });
      set({ messages: response.data.messages || [], isLoading: false });
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch messages';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  // Fetch all messages for the current user (user inbox)
  fetchMessages: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/messages/user/messages', {
        params: { limit: 100, offset: 0 }
      });
      set({ messages: response.data.messages || [], isLoading: false });
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch messages';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  // Send a group message (works for both admin and user)
  sendGroupMessage: async (groupId, content, visibility = 'group', recipientId = null, parentMessageId = null) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post(`/messages/group/${groupId}/send`, {
        content,
        visibility,
        recipient_id: recipientId,
        parent_message_id: parentMessageId
      });
      const newMessage = response.data.data;
      set(state => ({
        messages: [...state.messages, newMessage],
        isLoading: false
      }));
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send message';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  // Admin: broadcast to entire group
  sendBroadcastMessage: async (groupId, content) => {
    return get().sendGroupMessage(groupId, content, 'group');
  },

  // Admin: send to specific recipients
  sendSelectiveMessage: async (groupId, recipientIds, content) => {
    set({ isLoading: true, error: null });
    try {
      // Send as private message to each recipient via the group send endpoint
      const response = await api.post(`/messages/group/${groupId}/send`, {
        content,
        visibility: 'private',
        recipient_id: recipientIds[0] || null
      });
      const newMessage = response.data.data;
      set(state => ({
        messages: [...state.messages, newMessage],
        isLoading: false
      }));
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send message';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  // Mark a message as read
  markMessageAsRead: async (messageId) => {
    try {
      await api.put(`/messages/${messageId}/read`);
      set(state => ({
        messages: state.messages.map(m =>
          m._id === messageId ? { ...m, status: 'read' } : m
        )
      }));
      return true;
    } catch (error) {
      console.error('Failed to mark as read:', error);
      return false;
    }
  },

  // Get delivery status for a message (admin only)
  getDeliveryStatus: async (messageId) => {
    try {
      const response = await api.get(`/messages/${messageId}/delivery-status`);
      return response.data.deliveryStatus;
    } catch (error) {
      console.error('Failed to get delivery status:', error);
      return null;
    }
  },

  // Soft-delete a message and remove it from local state
  deleteMessage: async (messageId) => {
    try {
      await api.deleteReq(`/messages/${messageId}`);
      set(state => ({
        messages: state.messages.filter(m => m._id !== messageId)
      }));
      return true;
    } catch (error) {
      console.error('Failed to delete message:', error);
      return false;
    }
  },

  // Direct setter for external updates (e.g. socket events)
  setMessages: (updater) => set(state => ({
    messages: typeof updater === 'function' ? updater(state.messages) : updater
  })),

  selectMessage: (message) => set({ selectedMessage: message }),

  clearError: () => set({ error: null })
}));
