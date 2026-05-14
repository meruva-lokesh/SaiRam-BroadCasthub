import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../services/api';
import { authAPI } from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isLoggedIn: false,
  userRole: null,
  isLoading: false,
  error: null,

  initialize: async () => {
    try {
      const savedToken = await AsyncStorage.getItem('authToken');
      const savedUser = await AsyncStorage.getItem('user');

      if (savedToken && savedUser) {
        const userData = JSON.parse(savedUser);
        set({
          token: savedToken,
          user: userData,
          isLoggedIn: true,
          userRole: userData.role
        });
        api.setAuthToken(savedToken);
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data;

      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      api.setAuthToken(token);

      set({
        user,
        token,
        isLoggedIn: true,
        userRole: user.role,
        isLoading: false
      });

      return { success: true };
    } catch (error) {
      const isPending = error.response?.data?.pending;
      const message = error.response?.data?.message || 'Login failed';
      set({ error: message, isLoading: false });
      return { success: false, pending: isPending, message };
    }
  },

  registerAdmin: async (email, password, firstName, lastName, registrationCode) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/admin/register', {
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        registration_code: registrationCode
      });
      const { user, token } = response.data;

      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      api.setAuthToken(token);

      set({
        user,
        token,
        isLoggedIn: true,
        userRole: user.role,
        isLoading: false
      });

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  // Returns { success, pending, message } — does NOT log in if pending
  registerUser: async (email, password, firstName, lastName) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/user/register', {
        email,
        password,
        first_name: firstName,
        last_name: lastName
      });

      set({ isLoading: false });

      // Backend returns { pending: true } — no token, just a success message
      if (response.data.pending) {
        return { success: true, pending: true, message: response.data.message };
      }

      return { success: true, pending: false };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('user');
    api.setAuthToken(null);

    set({
      user: null,
      token: null,
      isLoggedIn: false,
      userRole: null,
      error: null
    });
  },

  updateProfile: async (updates) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put('/auth/profile', updates);
      const userData = response.data.user;

      await AsyncStorage.setItem('user', JSON.stringify(userData));

      set({
        user: userData,
        isLoading: false
      });

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  // ── Forgot Password flow ───────────────────────────────────────────────
  forgotPassword: async (email) => {
    set({ isLoading: true, error: null });
    try {
      await authAPI.forgotPassword({ email });
      set({ isLoading: false });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send OTP';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  verifyOTP: async (email, otp) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.verifyOTP({ email, otp });
      set({ isLoading: false });
      return { success: true, resetToken: response.data.resetToken };
    } catch (error) {
      const message = error.response?.data?.message || 'Invalid OTP';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  resetPassword: async (resetToken, newPassword) => {
    set({ isLoading: true, error: null });
    try {
      await authAPI.resetPassword({ resetToken, newPassword });
      set({ isLoading: false });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reset password';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  clearError: () => set({ error: null })
}));
