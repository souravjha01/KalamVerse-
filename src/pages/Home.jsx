import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Feather, BookOpen, AlignLeft, Palette } from 'lucide-react';
import FeedPost from '../components/feed/FeedPost';
import CreatePost from '../components/feed/CreatePost';
import usePostStore from '../store/usePostStore';
import useThemeStore, { THEMES } from '../store/useThemeStore';

const TABS = [
  { id: 'all', label: 'All', icon: AlignLeft },
  { id: 'poem', label: 'Poems', icon: Feather },
  { id: 'story', label: 'Stories', icon: BookOpen },
  { id: 'trending', label: 'Popular', icon: Flame },
];

const Home = () => {
  const { posts, isLoading, fetchPosts } = usePostStore();
  const { theme, cycleTheme } = useThemeStore();
  const [activeTab, setActiveTab] = useState('all');
  const activeTheme = THEMES.find((t) => t.id === theme) || THEMES[0];

  useEffect(() => {
    fetchPosts(activeTab);
  }, [activeTab, fetchPosts]);

  const filteredPosts = posts;

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto min-h-screen">
      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-xl border-b border-kv-border/50 transition-colors">
        <div className="px-5 pt-4 pb-0">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg font-semibold text-kv-text">Home</h1>
            <button
              onClick={cycleTheme}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-kv-surface border border-kv-border hover:border-kv-primary/50 text-xs font-medium text-kv-textMuted hover:text-kv-text transition-colors"
              title="Switch Theme"
            >
              <span className={`w-2 h-2 rounded-full ${activeTheme.dot}`} />
              <Palette className="w-3.5 h-3.5 text-kv-primary" />
              <span className="hidden sm:inline">{activeTheme.name}</span>
            </button>
          </div>

          {/* Feed Filter Tabs */}
          <div className="flex gap-0.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex-1 py-3 text-xs sm:text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-1.5 ${activeTab === tab.id
                    ? 'text-kv-text font-semibold'
                    : 'text-kv-textMuted hover:text-kv-text'
                    }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] w-10 bg-kv-primary rounded-t-full"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ── Quick Compose ── */}
      <CreatePost />

      {/* ── Feed ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 pb-24"
        >
          {isLoading ? (
            <div className="py-16 text-center text-kv-textMuted text-sm">Loading feed...</div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-16 text-center px-4">
              <div className="w-11 h-11 rounded-xl bg-kv-surface border border-kv-border flex items-center justify-center mx-auto mb-3">
                <Feather className="w-5 h-5 text-kv-primary" />
              </div>
              <p className="text-kv-text font-serif text-base font-semibold">No posts yet</p>
              <p className="text-kv-textMuted text-xs mt-1">
                Sign in and publish your first poem, story, or thought.
              </p>
            </div>
          ) : (
            filteredPosts.map((post) => <FeedPost key={post.id} post={post} />)
          )}

          <div className="py-14 text-center px-4">
            <div className="w-10 h-10 rounded-xl bg-kv-surface border border-kv-border flex items-center justify-center mx-auto mb-3">
              <Feather className="w-4 h-4 text-kv-textMuted" />
            </div>
            <p className="text-kv-text font-serif italic text-sm">
              "Words are our most inexhaustible source of magic."
            </p>
            <p className="text-kv-textMuted text-xs mt-1.5">You're all caught up.</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Home;