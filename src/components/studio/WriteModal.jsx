import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Feather, BookOpen, MessageSquare, Sparkles, Send, Eye, PenTool, Image as ImageIcon } from 'lucide-react';
import clsx from 'clsx';
import usePostStore from '../../store/usePostStore';
import useAuthStore from '../../store/useAuthStore';

const GENRES = [
  'Contemporary Poetry',
  'Cyberpunk Short',
  'Dark Fantasy',
  'Sci-Fi',
  'Literary Fiction',
  'Writing Process',
  'Surreal Verse',
];

const WriteModal = () => {
  const { isWriteModalOpen, closeWriteModal, activeWriteType, addPost } = usePostStore();
  const { user, isAuthenticated, openAuthModal } = useAuthStore();

  const [type, setType] = useState(activeWriteType || 'poem');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [genre, setGenre] = useState('Contemporary Poetry');
  const [coverImage, setCoverImage] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  // Sync type when store's activeWriteType changes (e.g., clicking Write Stanza vs story button)
  useEffect(() => {
    if (activeWriteType) setType(activeWriteType);
  }, [activeWriteType]);

  if (!isWriteModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    if (!isAuthenticated) {
      closeWriteModal();
      openAuthModal();
      return;
    }

    const newPost = {
      id: `post-${Date.now()}`,
      type,
      title: type === 'story' ? (title.trim() || 'Untitled Manuscript') : null,
      author: {
        name: user?.name || 'Sourav Jha',
        role: user?.role || 'Author & Creator',
        isVerified: true,
        avatar: user?.avatar || 'SJ',
        username: user?.username || '@sourav_kalam',
      },
      timestamp: 'Just now',
      genre,
      content: content.trim(),
      coverImage: type === 'story' && coverImage ? coverImage : null,
      stats: { likes: 1, comments: 0, reposts: 0 },
      isLikedByMe: true,
      isBookmarkedByMe: false,
    };

    addPost(newPost);
    // Reset fields and close
    setTitle('');
    setContent('');
    setCoverImage('');
    setShowPreview(false);
    closeWriteModal();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeWriteModal}
          className="absolute inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', duration: 0.4 }}
          className="relative w-full max-w-2xl bg-kv-surface border border-kv-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-kv-border bg-glass-gradient">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-kv-primary/15 border border-kv-primary/30 flex items-center justify-center text-kv-primary shadow-sm">
                <PenTool className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-kv-text text-lg">Write</h2>
                <p className="text-xs text-kv-textMuted">Compose something and share it</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all',
                  showPreview
                    ? 'bg-kv-primary text-white border-kv-primary'
                    : 'bg-kv-surface text-kv-textMuted border-kv-border hover:text-kv-text'
                )}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
              <button
                onClick={closeWriteModal}
                className="p-1.5 rounded-full text-kv-textMuted hover:text-kv-text hover:bg-kv-surfaceHover transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Type Selector Tabs */}
          <div className="flex px-6 pt-3 pb-2 gap-2 border-b border-kv-border/40 bg-kv-background/50">
            {[
              { id: 'poem', label: 'Poem / Verse', icon: Feather },
              { id: 'thought', label: 'Writer Insight', icon: MessageSquare },
              { id: 'story', label: 'Story Excerpt', icon: BookOpen },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className={clsx(
                  'flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all',
                  type === t.id
                    ? 'bg-kv-primary text-white shadow-[0_0_12px_rgba(99,102,241,0.3)]'
                    : 'text-kv-textMuted hover:text-kv-text hover:bg-kv-surfaceHover'
                )}
              >
                <t.icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* Body Content / Form */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
            {showPreview ? (
              /* Live Preview Mode */
              <div className="space-y-4 py-2">
                <div className="text-xs uppercase tracking-wider text-kv-textMuted font-mono">Preview</div>
                <div className="p-6 rounded-2xl bg-kv-background border border-kv-border/80">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full bg-kv-primary flex items-center justify-center text-white text-xs font-bold">
                      {user?.avatar || 'SJ'}
                    </div>
                    <div>
                      <p className="font-semibold text-kv-text text-sm">{user?.name || 'Sourav Jha'}</p>
                      <p className="text-xs text-kv-textMuted">{genre} · Just now</p>
                    </div>
                  </div>

                  {type === 'story' && title && (
                    <h3 className="font-serif text-xl font-bold text-kv-text mb-2">{title}</h3>
                  )}

                  {type === 'poem' ? (
                    <div className="py-5 px-6 my-2 bg-kv-surface/60 rounded-xl border border-kv-border/50 text-center font-serif text-base italic text-kv-text whitespace-pre-line leading-loose">
                      {content || 'Your verses will appear centered and elegantly typeset here…'}
                    </div>
                  ) : (
                    <p className="text-kv-text text-sm leading-relaxed whitespace-pre-line">
                      {content || 'Your crafted words will appear here…'}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* Editor Mode */
              <>
                {type === 'story' && (
                  <div>
                    <label className="text-xs font-semibold text-kv-textMuted uppercase tracking-wider block mb-1">
                      Manuscript Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., The Architecture of Starlight"
                      className="kv-input font-serif text-lg font-bold"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-kv-textMuted uppercase tracking-wider block mb-1">
                    {type === 'poem' ? 'Your poem' : type === 'story' ? 'Opening scene or excerpt' : 'Thought or note'}
                  </label>
                  <textarea
                    rows={type === 'poem' ? 8 : 6}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={
                      type === 'poem'
                        ? 'Write with rhyme or cadence...\nLines break with intention...\nWhere rhythm echoes truth.'
                        : 'Draft your literary piece with complete creative freedom...'
                    }
                    className={clsx(
                      'kv-input resize-none leading-relaxed',
                      type === 'poem' ? 'font-serif text-base text-center italic leading-loose' : 'font-sans text-sm'
                    )}
                  />
                </div>

                {type === 'story' && (
                  <div>
                    <label className="text-xs font-semibold text-kv-textMuted uppercase tracking-wider block mb-1 flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5" /> Cover Image URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="kv-input text-xs"
                    />
                  </div>
                )}

                {/* Genre Selector */}
                <div>
                  <label className="text-xs font-semibold text-kv-textMuted uppercase tracking-wider block mb-2">
                    Select Literary Genre
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {GENRES.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGenre(g)}
                        className={clsx(
                          'px-3 py-1 rounded-full text-xs font-medium transition-all',
                          genre === g
                            ? 'bg-kv-primary/20 text-kv-primary border border-kv-primary/40 font-semibold'
                            : 'bg-kv-background border border-kv-border text-kv-textMuted hover:text-kv-text'
                        )}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Footer buttons */}
            <div className="pt-4 border-t border-kv-border/50 flex items-center justify-between">
              <span className="text-xs text-kv-textMuted font-mono">
                {content.trim().split(/\s+/).filter(Boolean).length} words · ~{Math.max(1, Math.ceil(content.length / 400))} min read
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeWriteModal}
                  className="px-4 py-2 text-sm text-kv-textMuted hover:text-kv-text font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!content.trim()}
                  className="kv-btn-primary px-5 py-2.5 flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  <span>Publish</span>
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default WriteModal;
