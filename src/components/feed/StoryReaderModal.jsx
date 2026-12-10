import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Heart, Bookmark, Share2, Volume2, CheckCircle2, ChevronRight, MessageSquare, Feather, Type } from 'lucide-react';
import clsx from 'clsx';
import usePostStore from '../../store/usePostStore';

const StoryReaderModal = () => {
  const { activeReadingStory, isReaderOpen, closeStoryReader, toggleLike, toggleBookmark } = usePostStore();
  const [fontSize, setFontSize] = useState('text-base'); // text-sm, text-base, text-lg, text-xl
  const [useSerif, setUseSerif] = useState(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isReaderOpen || !activeReadingStory) return null;

  const handleShare = () => {
    navigator.clipboard?.writeText?.(`${window.location.origin}/story/${activeReadingStory.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isLiked = activeReadingStory.isLikedByMe;
  const isBookmarked = activeReadingStory.isBookmarkedByMe;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-0 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeStoryReader}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Reader Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          transition={{ type: 'spring', duration: 0.4 }}
          className="relative w-full h-full md:max-w-4xl md:max-h-[92vh] bg-kv-surface border border-kv-border md:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* ── Top Floating Reader Toolbar ── */}
          <div className="flex items-center justify-between px-6 py-3.5 border-b border-kv-border/50 bg-kv-background/80 backdrop-blur-md z-20">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-kv-primary" />
              <span className="text-xs font-mono uppercase tracking-widest text-kv-textMuted font-bold">
                Kalam Reader Studio
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Font Type Toggle */}
              <button
                onClick={() => setUseSerif(!useSerif)}
                className={clsx(
                  'px-2.5 py-1 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1',
                  useSerif ? 'bg-kv-primary/15 text-kv-primary border-kv-primary/30' : 'bg-kv-surface border-kv-border text-kv-textMuted'
                )}
                title="Toggle Serif / Modern Sans Font"
              >
                <Type className="w-3.5 h-3.5" />
                <span>{useSerif ? 'Serif' : 'Sans'}</span>
              </button>

              {/* Font Size Adjuster */}
              <div className="flex items-center bg-kv-surface border border-kv-border rounded-xl p-0.5 text-xs">
                <button
                  onClick={() => setFontSize('text-sm')}
                  className={clsx('px-2 py-1 rounded-lg font-bold', fontSize === 'text-sm' ? 'bg-kv-primary text-white' : 'text-kv-textMuted')}
                >
                  A-
                </button>
                <button
                  onClick={() => setFontSize('text-base')}
                  className={clsx('px-2 py-1 rounded-lg font-bold', fontSize === 'text-base' ? 'bg-kv-primary text-white' : 'text-kv-textMuted')}
                >
                  A
                </button>
                <button
                  onClick={() => setFontSize('text-lg')}
                  className={clsx('px-2 py-1 rounded-lg font-bold', fontSize === 'text-lg' ? 'bg-kv-primary text-white' : 'text-kv-textMuted')}
                >
                  A+
                </button>
              </div>

              {/* Audio Narrator */}
              <button
                onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                className={clsx(
                  'hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium transition-all',
                  isPlayingAudio
                    ? 'bg-kv-primary text-white shadow-[0_0_12px_var(--kv-glow)]'
                    : 'bg-kv-surface border border-kv-border text-kv-textMuted hover:text-kv-text'
                )}
              >
                <Volume2 className={clsx('w-3.5 h-3.5', isPlayingAudio && 'animate-pulse')} />
                <span>{isPlayingAudio ? 'Audio Playing' : 'Voice Narration'}</span>
              </button>

              {/* Close Button */}
              <button
                onClick={closeStoryReader}
                className="p-1.5 rounded-full text-kv-textMuted hover:text-kv-text hover:bg-kv-surface transition-colors ml-2"
                title="Close Reader"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* ── Scrollable Reader Canvas ── */}
          <div className="flex-1 overflow-y-auto p-6 md:p-12 scrollbar-none">
            {/* Story Header */}
            <div className="max-w-2xl mx-auto mb-8 text-center">
              {activeReadingStory.genre && (
                <span className="inline-block px-3 py-1 rounded-full bg-kv-primary/10 border border-kv-primary/25 text-kv-primary text-xs font-semibold mb-4">
                  {activeReadingStory.genre}
                </span>
              )}

              <h1 className="font-serif text-3xl md:text-5xl font-bold text-kv-text leading-tight tracking-tight mb-3">
                {activeReadingStory.title || 'Untitled Manuscript'}
              </h1>

              {activeReadingStory.subtitle && (
                <p className="font-serif text-lg text-kv-textMuted italic mb-6">
                  {activeReadingStory.subtitle}
                </p>
              )}

              {/* Author Byline */}
              <div className="flex items-center justify-center gap-3 pt-2 pb-6 border-b border-kv-border/50">
                <div className="w-10 h-10 rounded-2xl bg-kv-primary flex items-center justify-center text-white font-bold text-sm shadow-sm">
                  {activeReadingStory.author?.avatar || activeReadingStory.author?.name?.charAt(0) || 'A'}
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-kv-text text-sm">{activeReadingStory.author?.name}</p>
                    {activeReadingStory.author?.isVerified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-kv-primary" />
                    )}
                  </div>
                  <p className="text-xs text-kv-textMuted">{activeReadingStory.readTime || '6 min read'} · KalamVerse Verified Manuscript</p>
                </div>
              </div>
            </div>

            {/* Story Cover Image Banner if Present */}
            {activeReadingStory.coverImage && (
              <div className="max-w-2xl mx-auto mb-10 rounded-2xl overflow-hidden shadow-xl border border-kv-border">
                <img
                  src={activeReadingStory.coverImage}
                  alt={activeReadingStory.title}
                  className="w-full h-64 md:h-80 object-cover"
                />
              </div>
            )}

            {/* Main Reading Text */}
            <div className={clsx(
              'max-w-2xl mx-auto leading-relaxed text-kv-text space-y-6',
              fontSize,
              useSerif ? 'font-serif' : 'font-sans'
            )}>
              {/* Intro Scene */}
              <div className="first-letter:text-5xl first-letter:font-bold first-letter:font-serif first-letter:text-kv-primary first-letter:mr-2 first-letter:float-left leading-loose whitespace-pre-line text-lg">
                {activeReadingStory.content}
              </div>

              {/* Full Chapters if defined */}
              {activeReadingStory.fullStory?.map((ch, i) => (
                <div key={i} className="pt-8 mt-8 border-t border-kv-border/40 space-y-4">
                  <h3 className="font-serif text-xl font-bold text-kv-primary tracking-wide">
                    {ch.chapter}
                  </h3>
                  <p className="leading-loose whitespace-pre-line text-kv-text">
                    {ch.text}
                  </p>
                </div>
              ))}

              {/* End of Excerpt Ornament */}
              <div className="py-12 text-center text-kv-textMuted flex flex-col items-center">
                <div className="flex items-center gap-3 text-kv-primary/60 mb-2">
                  <span>✦</span>
                  <Feather className="w-4 h-4" />
                  <span>✦</span>
                </div>
                <p className="text-xs font-mono tracking-widest uppercase text-kv-textMuted">
                  End of Selected Chapter
                </p>
                <p className="text-sm font-serif italic text-kv-text mt-1">
                  Protected under KalamVerse Digital Creator Copyright Registry
                </p>
              </div>
            </div>

            {/* Reader Social Actions */}
            <div className="max-w-2xl mx-auto pt-6 border-t border-kv-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleLike(activeReadingStory.id)}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all',
                    isLiked
                      ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                      : 'bg-kv-surface border-kv-border text-kv-textMuted hover:text-kv-text'
                  )}
                >
                  <Heart className={clsx('w-4 h-4', isLiked && 'fill-current')} />
                  <span>{activeReadingStory.stats?.likes || 0} Applauds</span>
                </button>

                <button
                  onClick={() => toggleBookmark(activeReadingStory.id)}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all',
                    isBookmarked
                      ? 'bg-kv-primary/10 text-kv-primary border-kv-primary/30'
                      : 'bg-kv-surface border-kv-border text-kv-textMuted hover:text-kv-text'
                  )}
                >
                  <Bookmark className={clsx('w-4 h-4', isBookmarked && 'fill-current')} />
                  <span>{isBookmarked ? 'Saved to Folio' : 'Bookmark'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {copied && <span className="text-xs text-emerald-400 font-mono">Link Copied!</span>}
                <button
                  onClick={handleShare}
                  className="p-2 rounded-xl bg-kv-surface border border-kv-border text-kv-textMuted hover:text-kv-text transition-colors"
                  title="Share Story Link"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default StoryReaderModal;
