import React from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Sparkles, ArrowRight, CheckCircle2, BookOpen } from 'lucide-react';
import LeftSidebar from './LeftSidebar';
import AuthModal from '../auth/AuthModal';
import MobileNav from './MobileNav';
import CosmicBackground from './CosmicBackground';
import WriteModal from '../studio/WriteModal';
import StoryReaderModal from '../feed/StoryReaderModal';

// ── Right Sidebar Mock Data ──
const trendingTopics = [
  { tag: 'CyberpunkFiction',  posts: '2.4K posts', category: 'Sci-Fi' },
  { tag: 'NightVerses',       posts: '1.8K posts', category: 'Poetry' },
  { tag: 'VerseConnect2026',  posts: '1.5K pitches', category: 'Publishing' },
  { tag: 'MidnightPoetry',    posts: '987 posts',  category: 'Lyrical' },
  { tag: 'ManuscriptAccepted',posts: '843 posts',  category: 'Community' },
];

const suggestedAuthors = [
  { name: 'Celeste Noir',  role: 'Dark Fantasy Poet',  avatar: 'CN', color: 'from-rose-800 to-stone-900', isVerified: true },
  { name: 'Nebula Press',  role: 'Sci-Fi Publisher',   avatar: 'NP', color: 'from-emerald-700 to-teal-950', isVerified: true },
  { name: 'Jin Soo Park',  role: 'Poet & Essayist',    avatar: 'JP', color: 'from-amber-700 to-stone-900', isVerified: true },
];

const RightSidebar = () => (
  <div className="space-y-5">
    {/* Literary Quote of the Day */}
    <div className="kv-card p-5 relative overflow-hidden bg-gradient-to-br from-kv-surface to-kv-surface/70">
      <div className="flex items-center gap-2 mb-2 text-kv-primary">
        <Sparkles className="w-4 h-4" />
        <span className="text-xs font-mono uppercase tracking-widest font-bold">Stanza of the Day</span>
      </div>
      <p className="font-serif italic text-sm text-kv-text leading-relaxed mb-2">
        "We do not write to escape reality; we write to construct architectures where truth can breathe."
      </p>
      <p className="text-[11px] text-kv-textMuted font-mono">— Editorial Selection</p>
    </div>

    {/* Trending Section */}
    <div className="kv-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-kv-primary" />
        <h3 className="font-serif font-bold text-kv-text text-sm">Trending in Universe</h3>
      </div>
      <div className="space-y-2.5">
        {trendingTopics.map((topic, i) => (
          <button
            key={topic.tag}
            className="w-full flex items-center justify-between group hover:bg-kv-surfaceHover rounded-xl px-3 py-2 transition-colors -mx-3 text-left"
          >
            <div>
              <p className="text-[10px] text-kv-textMuted font-mono font-medium">
                #{i + 1} · {topic.category}
              </p>
              <p className="text-sm font-semibold text-kv-text group-hover:text-kv-primary transition-colors">
                #{topic.tag}
              </p>
              <p className="text-[11px] text-kv-textMuted">{topic.posts}</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-kv-textMuted opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
          </button>
        ))}
      </div>
    </div>

    {/* Suggested Authors & Publishers */}
    <div className="kv-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-4 h-4 text-kv-primary" />
        <h3 className="font-serif font-bold text-kv-text text-sm">Literary Connections</h3>
      </div>
      <div className="space-y-3.5">
        {suggestedAuthors.map((author) => (
          <div key={author.name} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${author.color} flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-sm`}
              >
                {author.avatar}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-sm font-semibold text-kv-text truncate">{author.name}</p>
                  {author.isVerified && <CheckCircle2 className="w-3 h-3 text-kv-primary flex-shrink-0" />}
                </div>
                <p className="text-[11px] text-kv-textMuted truncate">{author.role}</p>
              </div>
            </div>
            <button className="flex-shrink-0 px-3 py-1.5 rounded-xl border border-kv-border hover:bg-kv-primary hover:border-kv-primary hover:text-white text-xs font-semibold text-kv-text transition-all duration-200">
              Connect
            </button>
          </div>
        ))}
      </div>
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