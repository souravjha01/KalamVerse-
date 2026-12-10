import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Sparkles, Heart, MessageCircle, BookOpen, Check, Award, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    category: 'match',
    icon: Sparkles,
    iconColor: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    title: 'Literary Match on VerseConnect!',
    description: 'Nebula Press expressed high interest in your Sci-Fi / Cyberpunk manuscript "Echoes of Syntax".',
    timestamp: '15m ago',
    isRead: false,
    actionUrl: '/messages',
    actionText: 'View Inquiry',
  },
  {
    id: 'n2',
    category: 'editorial',
    icon: Award,
    iconColor: 'text-kv-primary bg-kv-primary/10 border-kv-primary/20',
    title: 'Editorial Highlight',
    description: 'Your poem "The Architecture of Starlight" was picked for the KalamVerse Featured Works banner.',
    timestamp: '2h ago',
    isRead: false,
    actionUrl: '/explore',
    actionText: 'See Feature',
  },
  {
    id: 'n3',
    category: 'mention',
    icon: MessageCircle,
    iconColor: 'text-sky-400 bg-sky-400/10 border-sky-400/20',
    title: 'Celeste Noir commented on your verse',
    description: '"The metaphor of neural interfaces colliding with ancient folklore is stunning."',
    timestamp: '5h ago',
    isRead: true,
    actionUrl: '/home',
    actionText: 'Read Reply',
  },
  {
    id: 'n4',
    category: 'like',
    icon: Heart,
    iconColor: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
    title: 'Milestone: 1,000 Applauds',
    description: 'Your excerpt "Echoes of the Synth-Valley" crossed 1,000 reader appreciations across the verse.',
    timestamp: '1d ago',
    isRead: true,
    actionUrl: '/profile',
    actionText: 'View Analytics',
  },
  {
    id: 'n5',
    category: 'match',
    icon: BookOpen,
    iconColor: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    title: 'New Publishing Call Open',
    description: 'Crimson Ink opened submissions for Dark Speculative novellas with advance royalty contracts.',
    timestamp: '2d ago',
    isRead: true,
    actionUrl: '/verse-connect',
    actionText: 'Review Call',
  },
];

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'match', label: 'VerseConnect Matches' },
  { id: 'editorial', label: 'Editorial & Awards' },
  { id: 'mention', label: 'Mentions & Comments' },
];

const Notifications = () => {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activeCategory, setActiveCategory] = useState('all');

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const filtered = activeCategory === 'all'
    ? notifications
    : notifications.filter((n) => n.category === activeCategory);

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto border-r border-kv-border/50 min-h-screen pb-24 transition-colors">
      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-md border-b border-kv-border/50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-kv-primary" />
          <h1 className="text-xl font-serif font-bold text-kv-text">Notifications</h1>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-kv-primary text-white">
              {unreadCount} new
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-xs font-semibold text-kv-primary hover:text-kv-primaryHover transition-colors"
          >
            <Check className="w-3.5 h-3.5" /> Mark all read
          </button>
        )}
      </header>

      {/* ── Filter Pills ── */}
      <div className="px-6 py-3 border-b border-kv-border/30 flex gap-2 overflow-x-auto scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={clsx(
              'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap border',
              activeCategory === cat.id
                ? 'bg-kv-primary text-white border-kv-primary shadow-sm'
                : 'bg-kv-surface border-kv-border text-kv-textMuted hover:text-kv-text'
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* ── Notifications List ── */}
      <div className="divide-y divide-kv-border/40">
        {filtered.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={clsx(
                'p-5 flex items-start gap-4 transition-colors hover:bg-kv-surface/40 group',
                !item.isRead && 'bg-kv-primary/5'
              )}
            >
              {/* Icon badge */}
              <div
                className={clsx(
                  'w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 border shadow-sm',
                  item.iconColor
                )}
              >
                <Icon className="w-5 h-5" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-sm text-kv-text group-hover:text-kv-primary transition-colors">
                    {item.title}
                  </h3>
                  <span className="text-[11px] text-kv-textMuted flex-shrink-0 font-mono">{item.timestamp}</span>
                </div>

                <p className="text-sm text-kv-textMuted leading-relaxed mb-3">{item.description}</p>

                {item.actionUrl && (
                  <Link
                    to={item.actionUrl}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-kv-primary hover:text-kv-primaryHover transition-colors"
                  >
                    <span>{item.actionText}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                )}
              </div>

              {/* Unread indicator */}
              {!item.isRead && (
                <span className="w-2 h-2 rounded-full bg-kv-primary flex-shrink-0 mt-2 shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
              )}
            </motion.div>
          );
        })}

        {filtered.length === 0 && (
          <div className="py-20 text-center text-kv-textMuted">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="font-serif italic text-sm">No notifications in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
