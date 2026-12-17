import { create } from 'zustand';
import { postsApi } from '../api/client';

const usePostStore = create((set) => ({
  posts: [],
  isLoading: false,
  error: null,
  activeReadingStory: null,
  isWriteModalOpen: false,
  writeModalInitialType: 'poem',

  openWriteModal: (type = 'poem') => set({ isWriteModalOpen: true, writeModalInitialType: type }),
  closeWriteModal: () => set({ isWriteModalOpen: false }),

  openStoryModal: (story) => set({ activeReadingStory: story }),
  closeStoryModal: () => set({ activeReadingStory: null }),

  fetchPosts: async (filter = 'all') => {
    set({ isLoading: true, error: null });
    try {
      const { posts } = await postsApi.getAll(filter);
      set({ posts: posts || [], isLoading: false });
    } catch (err) {
      set({ isLoading: false, error: err.message });
    }
  },

  addPost: async (newPostData) => {
    const { post } = await postsApi.create(newPostData);
    set((state) => ({ posts: [post, ...state.posts] }));
    return post;
  },

  deletePost: async (postId) => {
    await postsApi.remove(postId);
    set((state) => ({
      posts: state.posts.filter((p) => p.id !== postId),
      activeReadingStory: state.activeReadingStory?.id === postId ? null : state.activeReadingStory,
    }));
  },

  toggleLike: async (postId) => {
    const data = await postsApi.like(postId);
    set((state) => ({
      posts: state.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              isLikedByMe: data.liked,
              stats: { ...p.stats, likes: data.likes },
            }
          : p
      ),
      activeReadingStory:
        state.activeReadingStory?.id === postId
          ? {
              ...state.activeReadingStory,
              isLikedByMe: data.liked,
              stats: { ...state.activeReadingStory.stats, likes: data.likes },
            }
          : state.activeReadingStory,
    }));
  },

  toggleBookmark: async (postId) => {
    const data = await postsApi.bookmark(postId);
    set((state) => ({
      posts: state.posts.map((p) =>
        p.id === postId ? { ...p, isBookmarkedByMe: data.bookmarked } : p
      ),
      activeReadingStory:
        state.activeReadingStory?.id === postId
          ? { ...state.activeReadingStory, isBookmarkedByMe: data.bookmarked }
          : state.activeReadingStory,
    }));
  },

  addComment: async (postId, text) => {
    const { comment } = await postsApi.addComment(postId, text);
    set((state) => ({
      posts: state.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [...(p.comments || []), comment],
              stats: { ...p.stats, comments: (p.stats?.comments || 0) + 1 },
            }
          : p
      ),
    }));
  },
}));

export default usePostStore;
