import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Sparkles, Heart, MessageCircle, Check } from 'lucide-react';
import clsx from 'clsx';
import { communityApi } from '../api/client';
import useAuthStore from '../store/useAuthStore';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'match', label: 'VerseConnect Matches' },
  { id: 'like', label: 'Likes' },
  { id: 'comment', label: 'Comments' },
];

const Notifications = () => {
  const { isAuthenticated, openAuthModal } = useAuthStore();
  const [notifications, setNotifications] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }
    setIsLoading(true);
    communityApi
      .getNotifications()
      .then((res) => setNotifications(res.notifications || []))
      .catch(() => setNotifications([]))
      .finally(() => setIsLoading(false));
  }, [isAuthenticated]);

  const handleMarkAllRead = async () => {
    await communityApi.markNotificationsRead().catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const filtered = notifications.filter((n) =>
    activeCategory === 'all' ? true : n.type === activeCategory
  );

  const getIcon = (type) => {
    if (type === 'like') return Heart;
    if (type === 'comment') return MessageCircle;
    return Sparkles;
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center max-w-2xl mx-auto">
        <Bell className="w-10 h-10 text-kv-primary mb-3" />
        <h2 className="text-xl font-serif font-bold text-kv-text mb-2">Sign in for Notifications</h2>
        <p className="text-sm text-kv-textMuted mb-5">See likes, comments, and publisher matches in real time.</p>
        <button onClick={openAuthModal} className="kv-btn-primary px-6 py-2.5 text-sm">
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen w-full max-w-2xl mx-auto pb-24">
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-xl border-b border-kv-border/50 px-5 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-semibold text-kv-text flex items-center gap-2">
            <Bell className="w-4 h-4 text-kv-primary" /> Notifications
          </h1>
          {notifications.some((n) => !n.read) && (
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1 text-xs text-kv-primary hover:underline font-medium"
            >
              <Check className="w-3.5 h-3.5" /> Mark all read
            </button>
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={clsx(
                'px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors',
                activeCategory === cat.id
                  ? 'bg-kv-primary text-white'
                  : 'bg-kv-surface border border-kv-border text-kv-textMuted hover:text-kv-text'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </header>

      <div className="p-4 space-y-2.5">
        {isLoading ? (
          <p className="text-center text-sm text-kv-textMuted py-12">Loading notifications...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="w-8 h-8 text-kv-textMuted mx-auto mb-2 opacity-60" />
            <p className="text-sm font-medium text-kv-text">No notifications yet</p>
            <p className="text-xs text-kv-textMuted mt-1">Activity on your posts and pitches will appear here.</p>
          </div>
        ) : (
          filtered.map((n) => {
            const Icon = getIcon(n.type);
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={clsx(
                  'kv-card p-4 flex items-start gap-3',
                  !n.read && 'border-kv-primary/40 bg-kv-primary/5'
                )}
              >
                <div className="w-9 h-9 rounded-xl bg-kv-primary/15 text-kv-primary flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-kv-text">{n.message}</p>
                  <p className="text-[11px] text-kv-textMuted mt-1 font-mono">{n.time}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Notifications;
