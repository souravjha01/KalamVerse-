import { create } from 'zustand';

const STORAGE_KEY = 'kalamverse-active-user';

// Default authentic creator profile
const defaultUser = {
  id: 'usr_sourav_01',
  name: 'Sourav Jha',
  username: '@sourav_kalam',
  email: 'sourav@kalamverse.com',
  role: 'Speculative Author & Systems Architect',
  type: 'author',
  avatar: 'SJ',
  bio: 'Author of speculative fiction exploring the threshold where technology converges with human consciousness. Founder of the KalamVerse literary ecosystem.',
  location: 'New Delhi & Worldwide',
  website: 'https://kalamverse.com',
  joinedDate: 'July 2026',
  isVerified: true,
  followersCount: 14200,
  followingCount: 380,
  manuscriptsCount: 3,
};

const getStoredUser = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved user', e);
      }
    }
  }
  return defaultUser;
};

const useAuthStore = create((set, get) => ({
  isAuthenticated: true, // Default to genuine authenticated creator
  user: getStoredUser(),
  isAuthModalOpen: false,
  authToken: typeof window !== 'undefined' ? localStorage.getItem('kalamverse-token') : null,

  openAuthModal: () => set({ isAuthModalOpen: true }),
  closeAuthModal: () => set({ isAuthModalOpen: false }),

  // Real registration / login handler
  login: (userData, token = null) => {
    const activeUser = {
      id: userData.id || `usr_${Date.now()}`,
      name: userData.name || 'Author',
      username: userData.username || `@${(userData.name || 'author').replace(/\s+/g, '').toLowerCase()}`,
      email: userData.email,
      role: userData.role || (userData.type === 'publisher' ? 'Independent Publisher' : 'Literary Author'),
      type: userData.type || 'author',
      avatar: (userData.name || 'A').charAt(0).toUpperCase(),
      bio: userData.bio || 'Storyteller on KalamVerse.',
      location: userData.location || 'Global',
      website: userData.website || '',
      joinedDate: 'September 2026',
      isVerified: userData.isVerified || false,
      followersCount: userData.followersCount || 1,
      followingCount: userData.followingCount || 0,
      manuscriptsCount: userData.manuscriptsCount || 0,
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activeUser));
      if (token) localStorage.setItem('kalamverse-token', token);
    }

    set({ isAuthenticated: true, user: activeUser, isAuthModalOpen: false, authToken: token });
  },

  updateProfile: (updates) => {
    const currentUser = get().user || defaultUser;
    const updated = { ...currentUser, ...updates };
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
    set({ user: updated });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('kalamverse-token');
    }
    set({ isAuthenticated: false, user: null, authToken: null });
  },

  // Backward compatibility mock
  loginMock: (role = 'author', customName = '') => {
    get().login({
      name: customName || (role === 'publisher' ? 'Nebula Press' : 'Sourav Jha'),
      type: role,
      role: role === 'publisher' ? 'Traditional Literary Imprint' : 'Author & Full Stack Architect',
      isVerified: true,
    });
  },

  logoutMock: () => get().logout(),
}));

export default useAuthStore;