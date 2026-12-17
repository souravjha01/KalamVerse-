import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Sparkles, CheckCircle2 } from 'lucide-react';
import LeftSidebar from './LeftSidebar';
import AuthModal from '../auth/AuthModal';
import MobileNav from './MobileNav';
import CosmicBackground from './CosmicBackground';
import WriteModal from '../studio/WriteModal';
import StoryReaderModal from '../feed/StoryReaderModal';
import { communityApi } from '../../api/client';
import usePostStore from '../../store/usePostStore';

const RightSidebar = () => {
  const [suggestedAuthors, setSuggestedAuthors] = useState([]);
  const { posts } = usePostStore();

  useEffect(() => {
    communityApi
      .getSuggestedUsers()
      .then((res) => setSuggestedAuthors(res.users || []))
      .catch(() => setSuggestedAuthors([]));
  }, []);

  const genreCounts = posts.reduce((acc, p) => {
    const g = p.genre || 'Literary';
    acc[g] = (acc[g] || 0) + 1;
    return acc;
  }, {});
  const trendingGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Literary Quote of the Day */}
      <div className="kv-card p-5 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2 text-kv-primary">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-mono uppercase tracking-widest font-bold">Stanza of the Day</span>
        </div>
        <p className="font-serif italic text-sm text-kv-text leading-relaxed mb-2">
          "We do not write to escape reality; we write to construct architectures where truth can breathe."
        </p>
        <p className="text-[11px] text-kv-textMuted font-mono">— Editorial Selection</p>
      </div>

      {/* Live Genre Activity */}
      <div className="kv-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-kv-primary" />
          <h3 className="font-serif font-bold text-kv-text text-sm">Active Genres</h3>
        </div>
        {trendingGenres.length === 0 ? (
          <p className="text-xs text-kv-textMuted">Publish works to see live genre activity.</p>
        ) : (
          <div className="space-y-2.5">
            {trendingGenres.map(([genre, count], i) => (
              <div key={genre} className="w-full flex items-center justify-between rounded-xl px-2 py-1.5">
                <div>
                  <p className="text-[10px] text-kv-textMuted font-mono font-medium">#{i + 1}</p>
                  <p className="text-sm font-semibold text-kv-text">{genre}</p>
                  <p className="text-[11px] text-kv-textMuted">{count} {count === 1 ? 'post' : 'posts'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Community Authors & Publishers */}
      <div className="kv-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-4 h-4 text-kv-primary" />
          <h3 className="font-serif font-bold text-kv-text text-sm">Authors & Publishers</h3>
        </div>
        {suggestedAuthors.length === 0 ? (
          <p className="text-xs text-kv-textMuted">No other accounts registered yet.</p>
        ) : (
          <div className="space-y-3.5">
            {suggestedAuthors.map((author) => (
              <div key={author.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-kv-primary flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {author.avatar || author.name?.charAt(0) || 'A'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-sm font-semibold text-kv-text truncate">{author.name}</p>
                      {author.isVerified && <CheckCircle2 className="w-3 h-3 text-kv-primary flex-shrink-0" />}
                    </div>
                    <p className="text-[11px] text-kv-textMuted truncate">{author.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-2 pt-2 text-[11px] text-kv-textMuted/70 space-y-1">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {['Manuscript Terms', 'Privacy', 'Publishing Rights', 'About'].map((l) => (
            <span key={l} className="hover:text-kv-text transition-colors cursor-pointer">
              {l}
            </span>
          ))}
        </div>
        <p className="font-mono text-[10px]">© 2026 KalamVerse Inc. Built for Storytellers.</p>
      </div>
    </div>
  );
};

const AppLayout = () => {
  return (
    <>
      {/* ── Ambient Background Canvas ── */}
      <CosmicBackground />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-[1440px] mx-auto min-h-screen grid grid-cols-1 md:grid-cols-[72px_1fr] lg:grid-cols-[260px_1fr_310px] gap-0 px-0 md:px-4 lg:px-6 relative pb-20 md:pb-0"
      >
        {/* Left Navigation */}
        <div className="hidden md:block">
          <LeftSidebar />
        </div>

        {/* Main Content Area */}
        <main className="min-h-screen border-x border-kv-border/40 transition-colors relative z-10">
          <Outlet />
        </main>

        {/* Right Info Sidebar */}
        <aside className="hidden lg:block h-screen sticky top-0 pt-6 pl-6 overflow-y-auto scrollbar-none">
          <RightSidebar />
        </aside>
      </motion.div>

      {/* Global Modals */}
      <MobileNav />
      <AuthModal />
      <WriteModal />
      <StoryReaderModal />
    </>
  );
};

export default AppLayout;