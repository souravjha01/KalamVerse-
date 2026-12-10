// KalamVerse Production API Client
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('kalamverse-token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'API request failed');
    }
    return data;
  } catch (err) {
    console.warn(`[KalamVerse API] Fallback to client state (${endpoint}):`, err.message);
    throw err;
  }
};

// Auth API endpoints
export const authApi = {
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
};

// Posts & Stories API endpoints
export const postsApi = {
  getAll: (filter = 'all') => apiRequest(`/posts?type=${filter}`),
  create: (postData) =>
    apiRequest('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    }),
  like: (postId) => apiRequest(`/posts/${postId}/like`, { method: 'POST' }),
  bookmark: (postId) => apiRequest(`/posts/${postId}/bookmark`, { method: 'POST' }),
};

// VerseConnect & Publishers API
export const verseConnectApi = {
  getPublishers: (genre = '') => apiRequest(`/verse-connect/publishers?genre=${genre}`),
  swipe: (publisherId, direction) =>
    apiRequest('/verse-connect/swipe', {
      method: 'POST',
      body: JSON.stringify({ publisherId, direction }),
    }),
};
