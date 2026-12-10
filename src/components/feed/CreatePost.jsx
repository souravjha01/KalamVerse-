import React, { useState, useRef } from 'react';
import { Feather, MessageSquare, BookOpen, Send, Sparkles, Maximize2 } from 'lucide-react';
import clsx from 'clsx';
import useAuthStore from '../../store/useAuthStore';
import usePostStore from '../../store/usePostStore';

const POST_TYPES = [
  { id: 'thought', label: 'Thought', icon: MessageSquare, placeholder: "What's on your mind?" },
  { id: 'poem',    label: 'Poem',    icon: Feather,        placeholder: 'Write a poem… any form works.' },
  { id: 'story',   label: 'Story',   icon: BookOpen,       placeholder: 'Start with a scene or an opening line…' },
];

const CreatePost = () => {
  const { user, isAuthenticated, openAuthModal } = useAuthStore();
  const { addPost, openWriteModal } = usePostStore();
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState('thought');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef(null);

  const activeType = POST_TYPES.find((t) => t.id === postType);
  const charCount = content.length;
  const maxChars = postType === 'thought' ? 280 : 4000;
  const charRatio = Math.min(charCount / maxChars, 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    const newPost = {
      id: `post-${Date.now()}`,
      type: postType,
      title: postType === 'story' ? 'Draft Excerpt' : null,
      author: {
        name: user?.name || 'Sourav Jha',
        role: user?.role || 'Author & Creator',
        isVerified: true,
        avatar: user?.avatar || 'SJ',
        username: user?.username || '@sourav_kalam',
      },
      timestamp: 'Just now',
      genre: postType === 'poem' ? 'Contemporary Poetry' : postType === 'story' ? 'Sci-Fi Short' : 'Writer Insight',
      content: content.trim(),
      stats: { likes: 0, comments: 0, reposts: 0 },
      isLikedByMe: false,
      isBookmarkedByMe: false,
    };

    addPost(newPost);
    setContent('');
    setIsFocused(false);
  };

  // ── Unauthenticated State ──
  if (!isAuthenticated) {
    return (
      <div
        onClick={openAuthModal}
        className="px-5 py-4 border-b border-kv-border/40 flex items-center justify-between hover:bg-kv-surface/40 cursor-pointer transition-colors group"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-kv-surfaceHover border border-kv-border flex items-center justify-center text-kv-textMuted group-hover:text-kv-primary transition-colors">
            <Feather className="w-4 h-4" />
          </div>
          <p className="text-kv-textMuted text-sm group-hover:text-kv-text transition-colors">
            <span className="text-kv-primary font-semibold">Sign in</span> to share poems, stories & thoughts.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-kv-primary/10 text-kv-primary border border-kv-primary/30">
          Sign In
        </span>
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'px-6 py-4 border-b border-kv-border/40 transition-all duration-300',
        isFocused ? 'bg-kv-surface/40 backdrop-blur-md' : 'bg-transparent'
      )}
    >
      <div className="flex gap-3.5">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-2xl bg-kv-primary flex-shrink-0 flex items-center justify-center text-white font-bold text-sm shadow-sm">
          {user?.avatar || 'S'}
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-w-0">
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder={activeType?.placeholder}
            rows={isFocused ? 3 : 2}
            className={clsx(
              'w-full bg-transparent resize-none outline-none text-kv-text placeholder-kv-textMuted/70 transition-all text-sm leading-relaxed',
              postType === 'poem' && 'font-serif text-base text-center italic leading-loose'
            )}
          />

          {/* Controls Row */}
          {(isFocused || content) && (
            <div className="mt-3 flex items-center gap-2 border-t border-kv-border/40 pt-3">
              {/* Type Switcher */}
              <div className="flex items-center gap-1 bg-kv-background/80 border border-kv-border/60 p-1 rounded-xl">
                {POST_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setPostType(type.id)}
                    className={clsx(
                      'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all',
                      postType === type.id
                        ? 'bg-kv-surface text-kv-text shadow-sm'
                        : 'text-kv-textMuted hover:text-kv-text'
                    )}
                  >
                    <type.icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{type.label}</span>
                  </button>
                ))}
              </div>

              {/* Full Studio Opener Button */}
              <button
                type="button"
                onClick={() => openWriteModal(postType)}
                className="p-2 rounded-xl text-kv-textMuted hover:text-kv-primary hover:bg-kv-primary/10 transition-colors"
                title="Expand to Full Kalam Studio"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              <div className="flex-1" />

              {/* Character Indicator */}
              {charCount > 0 && (
                <div className="text-[11px] font-mono text-kv-textMuted">
                  {maxChars - charCount}
                </div>
              )}

              {/* Publish Button */}
              <button
                type="submit"
                disabled={!content.trim()}
                className={clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs transition-all duration-200',
                  content.trim()
                    ? 'kv-btn-primary'
                    : 'bg-kv-border/40 text-kv-textMuted cursor-not-allowed'
                )}
              >
                <span>Publish</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CreatePost;