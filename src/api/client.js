// KalamVerse Production API Client
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1');

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('kalamverse-token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Cannot reach backend server (port 5000). Please run "npm run server" in a terminal.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }
  return data;
};

// Auth API endpoints
export const authApi = {
  sendOtp: (email, mode = 'login') =>
    apiRequest('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email, mode }),
    }),
  verifyOtpLogin: (email, otp) =>
    apiRequest('/auth/verify-otp-login', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),
  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (userData) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
  getProfile: () => apiRequest('/auth/me'),
  updateProfile: (updates) =>
    apiRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),
};

// Posts & Stories API endpoints
export const postsApi = {
  getAll: (filter = 'all') => apiRequest(`/posts?type=${encodeURIComponent(filter)}`),
  create: (postData) =>
    apiRequest('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    }),
  remove: (postId) => apiRequest(`/posts/${postId}`, { method: 'DELETE' }),
  like: (postId) => apiRequest(`/posts/${postId}/like`, { method: 'POST' }),
  bookmark: (postId) => apiRequest(`/posts/${postId}/bookmark`, { method: 'POST' }),
  addComment: (postId, content) =>
    apiRequest(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
};

// Community, Messages & Notifications API
export const communityApi = {
  getSuggestedUsers: () => apiRequest('/users/suggested'),
  getMessages: () => apiRequest('/messages'),
  sendMessage: (receiverId, content) =>
    apiRequest('/messages', {
      method: 'POST',
      body: JSON.stringify({ receiverId, content }),
    }),
  getNotifications: () => apiRequest('/notifications'),
  markNotificationsRead: () => apiRequest('/notifications/read', { method: 'POST' }),
};

// VerseConnect & Publishers API
export const verseConnectApi = {
  getPublishers: () => apiRequest('/verse-connect/publishers'),
  swipe: (publisherId, direction) =>
    apiRequest('/verse-connect/swipe', {
      method: 'POST',
      body: JSON.stringify({ publisherId, direction }),
    }),
};
