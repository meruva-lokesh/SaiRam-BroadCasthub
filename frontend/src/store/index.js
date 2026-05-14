import { create } from 'zustand';

const getStoredThemeMode = () => localStorage.getItem('themeMode') || 'light';

const getStoredAuthState = () => {
  const token = localStorage.getItem('authToken');
  const rawUser = localStorage.getItem('user');

  if (!token || !rawUser) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    return {
      user: null,
      token: null,
      isAuthenticated: false,
    };
  }

  try {
    const user = JSON.parse(rawUser);
    if (!user || typeof user !== 'object' || !user.role) {
      throw new Error('Invalid stored user');
    }

    return {
      user,
      token,
      isAuthenticated: true,
    };
  } catch (error) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    return {
      user: null,
      token: null,
      isAuthenticated: false,
    };
  }
};

const initialAuthState = getStoredAuthState();

export const useThemeStore = create((set) => ({
  mode: getStoredThemeMode(),

  toggleTheme: () => {
    set((state) => {
      const newMode = state.mode === 'light' ? 'dark' : 'light';
      localStorage.setItem('themeMode', newMode);
      return { mode: newMode };
    });
  },

  setTheme: (mode) => {
    localStorage.setItem('themeMode', mode);
    set({ mode });
  },
}));

export const useAuthStore = create((set) => ({
  ...initialAuthState,

  setAuth: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('authToken', token);
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateUser: (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    set({ user: userData, isAuthenticated: true });
  },
}));

export const useGroupStore = create((set) => ({
  groups: [],
  selectedGroup: null,
  loading: false,
  error: null,

  setGroups: (groups) => set({ groups }),
  setSelectedGroup: (group) => set({ selectedGroup: group }),
  addGroup: (group) => set((state) => ({ groups: [group, ...state.groups] })),
  updateGroup: (id, data) =>
    set((state) => ({
      groups: state.groups.map((group) => (group.id === id ? { ...group, ...data } : group)),
    })),
  deleteGroup: (id) =>
    set((state) => ({
      groups: state.groups.filter((group) => group.id !== id),
    })),

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));

export const useMessageStore = create((set) => ({
  messages: [],
  notifications: [],
  loading: false,
  error: null,

  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [message, ...state.messages] })),
  setNotifications: (notifications) => set({ notifications }),
  addNotification: (notification) =>
    set((state) => ({ notifications: [notification, ...state.notifications] })),

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
