import React, { useState, useEffect } from 'react';
import { Compass, Search, Feather } from 'lucide-react';
import clsx from 'clsx';
import usePostStore from '../store/usePostStore';
import FeedPost from '../components/feed/FeedPost';

const FILTERS = ['All', 'Poems', 'Stories', 'Thoughts'];

const Explore = () => {
  const { posts, isLoading, fetchPosts } = usePostStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchPosts('all');
  }, [fetchPosts]);

  const filtered = posts.filter((p) => {
    const matchesType =
      filter === 'All' ||
      (filter === 'Poems' && p.type === 'poem') ||
      (filter === 'Stories' && p.type === 'story') ||
      (filter === 'Thoughts' && p.type === 'thought');
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.content || '').toLowerCase().includes(q) ||
      (p.genre || '').toLowerCase().includes(q) ||
      (p.author?.name || '').toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  return (
    <div className="flex flex-col min-h-screen w-full max-w-2xl mx-auto pb-24">
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-xl border-b border-kv-border/50 px-5 pt-4 pb-3 space-y-3">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-kv-primary" />
          <h1 className="text-lg font-semibold text-kv-text">Explore</h1>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-kv-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search poems, stories, genres, or authors..."
            className="w-full bg-kv-surface border border-kv-border rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'px-3 py-1.5 rounded-xl text-xs font-medium transition-colors',
                filter === f
                  ? 'bg-kv-primary text-white'
                  : 'bg-kv-surface border border-kv-border text-kv-textMuted hover:text-kv-text'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1">
        {isLoading ? (
          <p className="text-center text-sm text-kv-textMuted py-16">Loading works...</p>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center px-4">
            <Feather className="w-8 h-8 text-kv-textMuted mx-auto mb-2 opacity-60" />
            <p className="text-sm font-medium text-kv-text">No matching works found</p>
            <p className="text-xs text-kv-textMuted mt-1">Try another keyword or publish a new work.</p>
          </div>
        ) : (
          filtered.map((post) => <FeedPost key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};

export default Explore;
