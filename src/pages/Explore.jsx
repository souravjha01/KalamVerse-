import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, TrendingUp, Users, Star, Heart, Bookmark, BookOpen, Feather, Search, CheckCircle2, Sparkles } from 'lucide-react';
import clsx from 'clsx';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const genres = [
  { id: 'all', label: 'All Universes', emoji: '✨' },
  { id: 'poetry', label: 'Poetry', emoji: '🪶' },
  { id: 'sci-fi', label: 'Sci-Fi', emoji: '🚀' },
  { id: 'dark-fantasy', label: 'Dark Fantasy', emoji: '🌑' },
  { id: 'cyberpunk', label: 'Cyberpunk', emoji: '🔮' },
  { id: 'literary-fiction', label: 'Literary Fiction', emoji: '📖' },
  { id: 'horror', label: 'Horror', emoji: '🕯️' },
  { id: 'romance', label: 'Romance', emoji: '💌' },
];

const featuredWorks = [
  {
    id: 'fw1',
    type: 'poem',
    genre: 'poetry',
    title: null,
    content: "Between the lines of borrowed light,\nI write the city into being—\nneon syllables on wet asphalt,\na grammar of disappearing.",
    author: { name: 'Lyra Voss', avatar: 'LV', isVerified: true },
    stats: { likes: 1842, bookmarks: 341 },
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: 'fw2',
    type: 'story',
    genre: 'sci-fi',
    title: 'The Last Cartographer',
    content: "She drew maps of places that no longer existed. After the Unraveling, memory was the only geography that mattered — and hers was running out of ink.",
    author: { name: 'Marcus Vance', avatar: 'MV', isVerified: false },
    stats: { likes: 3210, bookmarks: 892 },
    isLiked: true,
    isBookmarked: false,
    coverColor: 'from-emerald-950 via-teal-950 to-stone-950',
  },
  {
    id: 'fw3',
    type: 'poem',
    genre: 'dark-fantasy',
    title: null,
    content: "The witch counts her years\nin languages the living forgot.\nShe trades syllables for silence—\na fair price for a century of rain.",
    author: { name: 'Celeste Noir', avatar: 'CN', isVerified: true },
    stats: { likes: 967, bookmarks: 210 },
    isLiked: false,
    isBookmarked: true,
  },
  {
    id: 'fw4',
    type: 'story',
    genre: 'cyberpunk',
    title: 'Chrome & Confession',
    content: "The priest's neural implant flickered as she took my confession. 'The Church monitors all uploads,' she warned. I told her my sins anyway. Some data is worth dying for.",
    author: { name: 'Yael Obi', avatar: 'YO', isVerified: true },
    stats: { likes: 2105, bookmarks: 478 },
    isLiked: false,
    isBookmarked: false,
    coverColor: 'from-red-900 via-rose-900 to-black',
  },
  {
    id: 'fw5',
    type: 'thought',
    genre: 'literary-fiction',
    title: null,
    content: "The best first lines don't introduce a story — they make you grieve for a world you haven't entered yet. That's the contract. Reader mourns before they even begin.",
    author: { name: 'Sourav Jha', avatar: 'SJ', isVerified: true },
    stats: { likes: 512, bookmarks: 145 },
    isLiked: true,
    isBookmarked: false,
  },
  {
    id: 'fw6',
    type: 'poem',
    genre: 'romance',
    title: null,
    content: "You left a comma where I expected a period.\nI've been finishing the sentence ever since.",
    author: { name: 'Aria Montgomery', avatar: 'AM', isVerified: true },
    stats: { likes: 4320, bookmarks: 1203 },
    isLiked: false,
    isBookmarked: false,
  },
];

const risingAuthors = [
  {
    id: 'ra1',
    name: 'Celeste Noir',
    username: '@celeste_writes',
    avatar: 'CN',
    role: 'Dark Fantasy Poet',
    followers: '8.2K',
    genres: ['Dark Fantasy', 'Horror'],
    color: 'from-rose-800 to-stone-900',
    isFollowing: false,
  },
  {
    id: 'ra2',
    name: 'Yael Obi',
    username: '@yael_obi',
    avatar: 'YO',
    role: 'Cyberpunk Novelist',
    followers: '12.4K',
    genres: ['Cyberpunk', 'Sci-Fi'],
    color: 'from-rose-700 to-red-900',
    isFollowing: true,
  },
  {
    id: 'ra3',
    name: 'Priya Anand',
    username: '@priya_anand',
    avatar: 'PA',
    role: 'Literary Fiction Author',
    followers: '5.7K',
    genres: ['Literary Fiction', 'Memoir'],
    color: 'from-amber-600 to-orange-900',
    isFollowing: false,
  },
  {
    id: 'ra4',
    name: 'Jin Soo Park',
    username: '@jinsoo_tales',
    avatar: 'JP',
    role: 'Poet & Essayist',
    followers: '19.1K',
    genres: ['Poetry', 'Essays'],
    color: 'from-teal-600 to-emerald-900',
    isFollowing: false,
  },
  {
    id: 'ra5',
    name: 'Lyra Voss',
    username: '@lyra_voss',
    avatar: 'LV',
    role: 'Experimental Poet',
    followers: '3.3K',
    genres: ['Poetry', 'Surreal'],
    color: 'from-sky-600 to-blue-900',
    isFollowing: true,
  },
];

const inkwellPick = {
  title: 'The Weight of an Unwritten Word',
  type: 'Novel Excerpt',
  author: 'Marcus Vance',
  authorAvatar: 'MV',
  genre: 'Sci-Fi Speculative',
  quote: '"She kept a graveyard of abandoned first chapters — not out of failure, but out of love. Every story deserved to be started, even the ones not meant to be finished."',
  coverColor: 'from-stone-900 via-emerald-950 to-stone-950',
  readTime: '12 min read',
  stats: { likes: 8943, bookmarks: 2310 },
};

// ─── Animation Variants ───────────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const SectionHeader = ({ icon: Icon, label, sub }) => (
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-2">
      <Icon className="w-4 h-4 text-kv-primary" />
      <h2 className="text-base font-serif font-bold text-kv-text">{label}</h2>
    </div>
    {sub && <span className="text-xs text-kv-textMuted font-mono">{sub}</span>}
  </div>
);

const FeaturedCard = ({ work }) => {
  const [liked, setLiked] = useState(work.isLiked);
  const [bookmarked, setBookmarked] = useState(work.isBookmarked);

  return (
    <motion.article
      variants={itemVariants}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="group relative bg-kv-surface border border-kv-border rounded-2xl overflow-hidden hover:border-kv-primary/50 transition-all duration-300 shadow-md hover:shadow-[0_8px_32px_rgba(99,102,241,0.12)] flex flex-col justify-between"
    >
      {/* Story Cover Banner */}
      {work.type === 'story' && work.coverColor && (
        <div className={clsx('h-28 w-full bg-gradient-to-br relative overflow-hidden', work.coverColor)}>
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute bottom-2.5 left-3.5 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-white/80" />
            <span className="text-white/80 text-xs font-medium capitalize">{work.genre}</span>
          </div>
        </div>
      )}

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Author */}
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-7 h-7 rounded-full bg-kv-primary flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
              {work.author.avatar}
            </div>
            <div className="flex items-center gap-1 min-w-0">
              <span className="text-xs font-semibold text-kv-text truncate">{work.author.name}</span>
              {work.author.isVerified && <CheckCircle2 className="w-3 h-3 text-kv-primary flex-shrink-0" />}
            </div>
          </div>

          {/* Title */}
          {work.title && (
            <h3 className="font-serif font-bold text-kv-text text-base mb-1.5 leading-snug group-hover:text-kv-primary transition-colors">
              {work.title}
            </h3>
          )}

          {/* Content */}
          {work.type === 'poem' ? (
            <div className="relative py-3 px-4 bg-kv-background/70 rounded-xl border border-kv-border/50 mb-3 overflow-hidden">
              <div className="absolute left-0 top-0 w-0.5 h-full bg-kv-primary opacity-80" />
              <p className="font-serif text-xs leading-relaxed text-kv-text italic whitespace-pre-line text-center">
                {work.content}
              </p>
            </div>
          ) : (
            <p className="text-kv-textMuted text-xs leading-relaxed mb-3 line-clamp-3">{work.content}</p>
          )}
        </div>

        <div>
          {/* Genre Tag */}
          {work.type !== 'story' && (
            <span className="inline-block px-2 py-0.5 bg-kv-background border border-kv-border rounded-md text-[10px] text-kv-textMuted mb-3 font-medium capitalize">
              {work.genre.replace('-', ' ')}
            </span>
          )}

          {/* Action Bar */}
          <div className="flex items-center justify-between text-kv-textMuted border-t border-kv-border/40 pt-2.5 text-xs">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setLiked((p) => !p)}
                className={clsx('flex items-center gap-1 transition-colors', liked ? 'text-rose-500' : 'hover:text-rose-500')}
              >
                <Heart className={clsx('w-3.5 h-3.5', liked && 'fill-current')} />
                <span>{work.stats.likes + (liked && !work.isLiked ? 1 : !liked && work.isLiked ? -1 : 0)}</span>
              </button>
              <button
                onClick={() => setBookmarked((p) => !p)}
                className={clsx('flex items-center gap-1 transition-colors', bookmarked ? 'text-kv-primary' : 'hover:text-kv-primary')}
              >
                <Bookmark className={clsx('w-3.5 h-3.5', bookmarked && 'fill-current')} />
                <span>{work.stats.bookmarks}</span>
              </button>
            </div>
            <button className="font-semibold text-[11px] text-kv-primary hover:underline">
              Read →
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

const AuthorCard = ({ author }) => {
  const [following, setFollowing] = useState(author.isFollowing);

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="flex-shrink-0 w-44 bg-kv-surface border border-kv-border rounded-2xl p-3.5 hover:border-kv-primary/40 transition-all shadow-sm group"
    >
      <div
        className={clsx(
          'w-12 h-12 rounded-2xl bg-gradient-to-tr flex items-center justify-center text-white text-base font-bold mx-auto mb-2.5 shadow-md ring-1 ring-kv-border',
          author.color
        )}
      >
        {author.avatar}
      </div>

      <div className="text-center mb-2.5">
        <p className="font-semibold text-kv-text text-xs truncate">{author.name}</p>
        <p className="text-kv-textMuted text-[10px] truncate">{author.role}</p>
        <p className="text-kv-primary text-[11px] font-semibold mt-0.5">{author.followers} readers</p>
      </div>

      <button
        onClick={() => setFollowing((p) => !p)}
        className={clsx(
          'w-full py-1.5 rounded-xl text-xs font-bold transition-all',
          following
            ? 'bg-kv-surface border border-kv-border text-kv-textMuted hover:text-rose-400'
            : 'kv-btn-primary'
        )}
      >
        {following ? 'Connected' : 'Follow'}
      </button>
    </motion.div>
  );
};

// ─── Main Page ─────────────────────────────────────────────────────────────────

const Explore = () => {
  const [activeGenre, setActiveGenre] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredWorks = featuredWorks.filter((w) => {
    const matchesGenre = activeGenre === 'all' || w.genre === activeGenre;
    const matchesSearch =
      !searchQuery.trim() ||
      w.author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (w.title && w.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      w.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGenre && matchesSearch;
  });

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto border-r border-kv-border/50 min-h-screen pb-24 transition-colors">
      {/* ── Sticky Header with Live Search ── */}
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-md border-b border-kv-border/50 px-6 py-4 transition-colors space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-kv-primary" />
            <h1 className="text-xl font-serif font-bold text-kv-text">Explore Universes</h1>
          </div>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-kv-surface border border-kv-border text-kv-textMuted font-mono">
            Curated Catalog
          </span>
        </div>

        {/* Live Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-kv-textMuted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stanzas, titles, authors, or keywords..."
            className="w-full bg-kv-surface/90 border border-kv-border/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-kv-text placeholder-kv-textMuted focus:outline-none focus:border-kv-primary transition-all shadow-inner"
          />
        </div>
      </header>

      <div className="px-6 py-6 space-y-9">
        {/* ── Section 1: Genre Filter Carousel ── */}
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <SectionHeader icon={TrendingUp} label="Literary Themes" sub="Filtered Live" />
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none -mx-1 px-1">
            {genres.map((genre) => (
              <button
                key={genre.id}
                onClick={() => setActiveGenre(genre.id)}
                className={clsx(
                  'flex-shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border whitespace-nowrap',
                  activeGenre === genre.id
                    ? 'bg-kv-primary text-white border-kv-primary shadow-sm'
                    : 'bg-kv-surface border-kv-border text-kv-textMuted hover:border-kv-primary/40 hover:text-kv-text'
                )}
              >
                <span>{genre.emoji}</span>
                <span>{genre.label}</span>
              </button>
            ))}
          </div>
        </motion.section>

        {/* ── Section 2: Featured Works Grid ── */}
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <SectionHeader icon={Feather} label="Featured Manuscripts & Poems" sub={`${filteredWorks.length} pieces`} />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeGenre + searchQuery}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              {filteredWorks.length > 0 ? (
                filteredWorks.map((work) => <FeaturedCard key={work.id} work={work} />)
              ) : (
                <div className="col-span-2 text-center py-12 text-kv-textMuted">
                  <Feather className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="font-serif italic text-sm">No pieces matching your search query.</p>
                  <p className="text-xs mt-1">Try another theme or keyword.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.section>

        {/* ── Section 3: Rising Authors Carousel ── */}
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
          <SectionHeader icon={Users} label="Rising Authors & Essayists" sub="Weekly Breakouts" />
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-none">
            {risingAuthors.map((author) => (
              <AuthorCard key={author.id} author={author} />
            ))}
          </div>
        </motion.section>

        {/* ── Section 4: Inkwell Editorial Pick ── */}
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <SectionHeader icon={Star} label="Editorial Inkwell Pick" sub="Curator's Choice" />
          <div className="relative rounded-3xl overflow-hidden border border-kv-border shadow-xl bg-kv-surface group hover:border-kv-primary/50 transition-all">
            <div className={clsx('relative h-44 bg-gradient-to-br p-5 flex flex-col justify-between', inkwellPick.coverColor)}>
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-400 fill-current" /> Inkwell Weekly Pick
                </span>
                <span className="text-[11px] text-white/70 font-mono">{inkwellPick.readTime}</span>
              </div>
              <p className="font-serif text-white/95 text-xs sm:text-sm leading-relaxed italic line-clamp-3">
                {inkwellPick.quote}
              </p>
            </div>

            <div className="p-5 flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-kv-text text-base group-hover:text-kv-primary transition-colors">
                  {inkwellPick.title}
                </h3>
                <p className="text-xs text-kv-textMuted mt-0.5">By {inkwellPick.author} · {inkwellPick.genre}</p>
              </div>
              <button className="kv-btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Read
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default Explore;
