import { create } from 'zustand';
import { authApi } from '../api/client';

const STORAGE_KEY = 'kalamverse-active-user';
const TOKEN_KEY = 'kalamverse-token';

const getStoredUser = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem(TOKEN_KEY);
    const saved = localStorage.getItem(STORAGE_KEY);
    if (token && saved) {
      try {
        return JSON.parse(saved);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(TOKEN_KEY);
      }
    }
  }
  return null;
};

const initialUser = getStoredUser();

const useAuthStore = create((set, get) => ({
  isAuthenticated: Boolean(initialUser),
  user: initialUser,
  isAuthModalOpen: false,
  authToken: typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null,

  openAuthModal: () => set({ isAuthModalOpen: true }),
  closeAuthModal: () => set({ isAuthModalOpen: false }),

  login: (userData, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      if (token) localStorage.setItem(TOKEN_KEY, token);
    }
    set({
      isAuthenticated: true,
      user: userData,
      isAuthModalOpen: false,
      authToken: token || get().authToken,
    });
  },

  refreshUser: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    if (!token) {
      set({ isAuthenticated: false, user: null, authToken: null });
      return;
    }
    try {
      const { user } = await authApi.getProfile();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      set({ isAuthenticated: true, user, authToken: token });
    } catch {
      get().logout();
    }
  },

  updateProfile: async (updates) => {
    const { user } = await authApi.updateProfile(updates);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    }
    set({ user });
    return user;
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
    set({ isAuthenticated: false, user: null, authToken: null });
  },

  logoutMock: () => get().logout(),
}));

export default useAuthStore;
