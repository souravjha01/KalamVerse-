import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { X, Sparkles, BookOpen, Briefcase, MapPin, CheckCircle2, ArrowRight, FileText, Send, RotateCcw } from 'lucide-react';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';

// Mock Publishers & Literary Agencies
const INITIAL_PUBLISHERS = [
  {
    id: 1,
    name: "Nebula Press",
    type: "Traditional Publisher",
    seeking: ["Sci-Fi", "Cyberpunk", "Space Opera"],
    bio: "Award-winning independent publisher focusing on futuristic, high-concept, and speculative fiction. Currently seeking complete manuscripts and novellas for our 2027 prestige catalog.",
    location: "New York, USA",
    logo: "NP",
    color: "from-emerald-700 to-teal-950",
    advanceRange: "$15K – $40K Advance",
    acceptingQueries: true,
  },
  {
    id: 2,
    name: "Crimson Ink Publishing",
    type: "Hybrid Literary Press",
    seeking: ["Dark Fantasy", "Gothic Horror", "Supernatural Thriller"],
    bio: "We bring the shadows to light. Looking for bold, unapologetic voices exploring the eerie boundaries of myth, existential darkness, and psychological suspense.",
    location: "London, UK",
    logo: "CI",
    color: "from-rose-950 via-red-900 to-black",
    advanceRange: "$10K – $25K Advance",
    acceptingQueries: true,
  },
  {
    id: 3,
    name: "Lumina Digital Books",
    type: "Digital First Imprint",
    seeking: ["Contemporary Poetry", "Lyrical Essays", "Memoir"],
    bio: "Elevating modern poets and thinkers. Fast-tracked digital and deluxe print-on-demand publishing for authors with vibrant online readerships and lyrical prowess.",
    location: "San Francisco, Global",
    logo: "LB",
    color: "from-emerald-700 via-teal-900 to-slate-950",
    advanceRange: "$8K – $20K Advance",
    acceptingQueries: true,
  },
  {
    id: 4,
    name: "Aethelgard Literary Agency",
    type: "Literary Representation",
    seeking: ["Literary Fiction", "Historical Saga", "Surrealist Prose"],
    bio: "Premier boutique agency representing authors to major Big-5 houses. Seeking unforgettable character voices and rich historical or surrealist tapestries.",
    location: "Boston & Paris",
    logo: "AL",
    color: "from-amber-700 via-amber-950 to-stone-950",
    advanceRange: "Big-5 Representation",
    acceptingQueries: true,
  },
];

const DiscoveryCard = ({ profile, removeCard, isTop }) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  const opacity = useTransform(x, [-220, -150, 0, 150, 220], [0, 1, 1, 1, 0]);

  // Swipe indicators
  const connectOpacity = useTransform(x, [20, 100], [0, 1]);
  const passOpacity = useTransform(x, [-20, -100], [0, 1]);

  const handleDragEnd = (event, info) => {
    if (info.offset.x > 110) {
      removeCard(profile.id, 'right');
    } else if (info.offset.x < -110) {
      removeCard(profile.id, 'left');
    }
  };

  return (
    <motion.div
      className="absolute w-full h-full max-w-sm mx-auto left-0 right-0 origin-bottom select-none"
      style={{ x, rotate, opacity }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.95, y: 15, opacity: 0 }}
      animate={{ scale: isTop ? 1 : 0.95, y: isTop ? 0 : 15, opacity: 1 }}
      exit={{ x: x.get() || 200, opacity: 0, transition: { duration: 0.25 } }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
    >
      <div className="w-full h-full bg-kv-surface border border-kv-border rounded-3xl overflow-hidden shadow-2xl relative flex flex-col cursor-grab active:cursor-grabbing group">
        {/* Visual Swipe Badges */}
        <motion.div
          style={{ opacity: connectOpacity }}
          className="absolute top-6 left-6 z-30 border-2 border-emerald-400 bg-emerald-950/80 text-emerald-300 font-bold tracking-widest px-4 py-1.5 rounded-xl uppercase rotate-[-12deg] shadow-lg backdrop-blur-sm"
        >
          Match & Pitch
        </motion.div>

        <motion.div
          style={{ opacity: passOpacity }}
          className="absolute top-6 right-6 z-30 border-2 border-rose-400 bg-rose-950/80 text-rose-300 font-bold tracking-widest px-4 py-1.5 rounded-xl uppercase rotate-[12deg] shadow-lg backdrop-blur-sm"
        >
          Pass For Now
        </motion.div>

        {/* Card Header & Logo */}
        <div className={clsx('h-44 w-full bg-gradient-to-br flex flex-col justify-end p-6 relative overflow-hidden', profile.color)}>
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)]" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white font-serif font-bold text-2xl shadow-lg">
              {profile.logo}
            </div>
            <span className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-[11px] font-mono text-white/90">
              {profile.advanceRange}
            </span>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-6 flex-1 flex flex-col bg-glass-gradient">
          <div className="mb-3">
            <h3 className="text-2xl font-serif font-bold text-kv-text leading-tight">{profile.name}</h3>
            <div className="flex items-center gap-1.5 text-kv-primary text-xs font-semibold mt-1">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{profile.type}</span>
            </div>
          </div>

          <p className="text-kv-textMuted text-xs sm:text-sm leading-relaxed mb-4 line-clamp-3">
            {profile.bio}
          </p>

          <div className="mb-4">
            <h4 className="text-[11px] uppercase tracking-wider text-kv-textMuted font-mono font-semibold mb-2">
              Actively Seeking
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {profile.seeking.map((genre) => (
                <span
                  key={genre}
                  className="bg-kv-background border border-kv-border/80 px-2.5 py-1 rounded-lg text-xs font-medium text-kv-text"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-3 border-t border-kv-border/40 flex items-center justify-between text-kv-textMuted text-xs">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{profile.location}</span>
            </div>
            <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Accepting Queries
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const VerseConnect = () => {
  const navigate = useNavigate();
  const [cards, setCards] = useState(INITIAL_PUBLISHERS);
  const [activeFilter, setActiveFilter] = useState('All');
  const [matchedPublisher, setMatchedPublisher] = useState(null);

  const removeCard = (id, direction) => {
    const card = cards.find((c) => c.id === id);
    if (direction === 'right' && card) {
      setMatchedPublisher(card);
    }
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  const filteredCards = activeFilter === 'All'
    ? cards
    : cards.filter((c) => c.type.includes(activeFilter) || c.seeking.includes(activeFilter));

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto border-r border-kv-border/50 min-h-screen pb-20 transition-colors">
      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-md border-b border-kv-border/50 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-serif font-bold text-kv-text flex items-center gap-2">
            <Sparkles className="text-kv-primary w-5 h-5 animate-pulse" />
            VerseConnect
          </h1>
          <p className="text-xs text-kv-textMuted">Tinder for Authors & Publishing Imprints</p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-kv-surface border border-kv-border text-kv-primary">
          Author Discovery View
        </span>
      </header>

      {/* ── Filter Pills ── */}
      <div className="px-6 py-3 border-b border-kv-border/30 flex gap-2 overflow-x-auto scrollbar-none">
        {['All', 'Traditional', 'Hybrid', 'Sci-Fi', 'Poetry'].map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={clsx(
              'px-3.5 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap border',
              activeFilter === filter
                ? 'bg-kv-primary text-white border-kv-primary shadow-sm'
                : 'bg-kv-surface border-kv-border text-kv-textMuted hover:text-kv-text'
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* ── Card Deck View ── */}
      <div className="flex-1 relative flex items-center justify-center p-6 min-h-[560px] overflow-hidden">
        {filteredCards.length > 0 ? (
          <div className="relative w-full max-w-sm h-[510px]">
            <AnimatePresence>
              {filteredCards.map((profile, index) => {
                const isTop = index === filteredCards.length - 1;
                if (index < filteredCards.length - 2) return null;
                return (
                  <DiscoveryCard
                    key={profile.id}
                    profile={profile}
                    removeCard={removeCard}
                    isTop={isTop}
                  />
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-xs p-6"
          >
            <div className="w-16 h-16 bg-kv-surface rounded-full flex items-center justify-center mx-auto mb-4 border border-kv-border shadow-lg">
              <BookOpen className="text-kv-primary w-7 h-7" />
            </div>
            <h2 className="text-xl font-serif font-bold text-kv-text mb-2">Universe Synced!</h2>
            <p className="text-kv-textMuted text-xs leading-relaxed mb-6">
              You’ve reviewed all available publisher submission calls matching your filters.
            </p>
            <button
              onClick={() => setCards(INITIAL_PUBLISHERS)}
              className="kv-btn-primary px-5 py-2.5 inline-flex items-center gap-2 text-xs font-semibold"
            >
              <RotateCcw className="w-4 h-4" /> Reset Publisher Deck
            </button>
          </motion.div>
        )}
      </div>

      {/* ── Control Action Buttons ── */}
      {filteredCards.length > 0 && (
        <div className="py-4 flex items-center justify-center gap-6">
          <button
            onClick={() => removeCard(filteredCards[filteredCards.length - 1].id, 'left')}
            className="w-14 h-14 rounded-full bg-kv-surface border border-kv-border flex items-center justify-center text-rose-400 hover:bg-rose-500/10 hover:border-rose-400/60 transition-all hover:scale-110 shadow-lg"
            title="Pass"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={() => removeCard(filteredCards[filteredCards.length - 1].id, 'right')}
            className="w-14 h-14 rounded-full bg-kv-primary text-white border border-kv-primaryHover flex items-center justify-center hover:scale-110 transition-all shadow-[0_0_24px_rgba(99,102,241,0.4)]"
            title="Match & Pitch"
          >
            <Sparkles className="w-6 h-6" />
          </button>
        </div>
      )}

      {/* ── Match Celebration Modal ── */}
      <AnimatePresence>
        {matchedPublisher && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMatchedPublisher(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-kv-surface border border-kv-border rounded-3xl p-6 shadow-2xl text-center overflow-hidden"
            >
              {/* Confetti Glow Background */}
              <div className="absolute inset-0 bg-gradient-to-b from-kv-primary/15 via-transparent to-transparent pointer-events-none" />

              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-kv-primary flex items-center justify-center mx-auto mb-4 text-white shadow-[0_0_24px_rgba(245,158,11,0.5)]">
                <Sparkles className="w-8 h-8" />
              </div>

              <span className="text-[11px] font-mono font-bold tracking-widest text-kv-primary uppercase">
                Literary Connection Found
              </span>

              <h2 className="font-serif text-2xl font-bold text-kv-text mt-1 mb-2">
                It's a Publisher Match!
              </h2>

              <p className="text-kv-textMuted text-xs leading-relaxed mb-6">
                <span className="font-semibold text-kv-text">{matchedPublisher.name}</span> accepts submissions matching your portfolio genres. A direct inquiry channel is now open.
              </p>

              <div className="p-4 rounded-2xl bg-kv-background border border-kv-border/70 text-left mb-6 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-kv-textMuted">Imprint:</span>
                  <span className="font-semibold text-kv-text">{matchedPublisher.name}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-kv-textMuted">Type:</span>
                  <span className="font-semibold text-kv-text">{matchedPublisher.type}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-kv-textMuted">Representative Rate:</span>
                  <span className="font-semibold text-emerald-400">{matchedPublisher.advanceRange}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    setMatchedPublisher(null);
                    navigate('/messages');
                  }}
                  className="kv-btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
                >
                  <Send className="w-4 h-4" /> Message Editorial Team
                </button>

                <button
                  onClick={() => setMatchedPublisher(null)}
                  className="text-xs text-kv-textMuted hover:text-kv-text py-2 transition-colors font-medium"
                >
                  Continue Browsing Imprints
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VerseConnect;
