import React, { useState } from 'react';
import { MessageCircle, Heart, Repeat2, Bookmark, CheckCircle2, Volume2, Share2, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import usePostStore from '../../store/usePostStore';
import useAuthStore from '../../store/useAuthStore';

const FeedPost = ({ post }) => {
  const { toggleLike, toggleBookmark, openStoryModal, addComment, deletePost } = usePostStore();
  const { user, isAuthenticated, openAuthModal } = useAuthStore();
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [newComment, setNewComment] = useState('');

  const isLiked = post.isLikedByMe || false;
  const isBookmarked = post.isBookmarkedByMe || false;
  const isOwner = Boolean(isAuthenticated && user?.id && post.author?.id === user.id);
  const postComments = post.comments || [];

  const handleShare = () => {
    navigator.clipboard?.writeText?.(post.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!isAuthenticated) {
      openAuthModal();
      return;
    }
    const text = newComment.trim();
    setNewComment('');
    await addComment(post.id, text);
  };

  const handleLike = () => {
    if (!isAuthenticated) return openAuthModal();
    toggleLike(post.id);
  };

  const handleBookmark = () => {
    if (!isAuthenticated) return openAuthModal();
    toggleBookmark(post.id);
  };

  // ── Render Content Types ──
  const renderContent = () => {
    switch (post.type) {
      case 'poem':
        return (
          <div className="my-3 relative">
            <div className="py-7 px-8 bg-gradient-to-br from-kv-surface/90 via-kv-surface/60 to-kv-surface/30 backdrop-blur-md rounded-2xl border border-kv-border/60 relative overflow-hidden group/poem shadow-sm hover:border-kv-primary/40 transition-all duration-300">
              {/* Left luminous accent bar */}
              <div className="absolute left-0 top-0 w-[3px] h-full bg-kv-primary opacity-80 group-hover/poem:opacity-100 transition-opacity rounded-r-full" />

              {/* Audio recitation button for poems */}
              <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                <button
                  onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                  className={clsx(
                    'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono transition-all',
                    isPlayingAudio
                      ? 'bg-kv-primary text-white shadow-[0_0_12px_var(--kv-glow)]'
                      : 'bg-kv-background/80 text-kv-textMuted hover:text-kv-text border border-kv-border/50'
                  )}
                  title="Audio Spoken-Word Recitation"
                >
                  {isPlayingAudio ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                      <span className="text-[10px]">Playing Recitation</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span className="text-[10px]">Listen</span>
                    </>
                  )}
                </button>
              </div>

              {/* Simulated audio waveform when playing */}
              {isPlayingAudio && (
                <div className="mb-4 flex items-center justify-center gap-1 h-5 pt-2">
                  {[40, 75, 95, 60, 85, 100, 45, 90, 70, 80, 50, 95, 65, 40].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 bg-kv-primary rounded-full animate-pulse"
                      style={{
                        height: `${h}%`,
                        animationDelay: `${i * 0.1}s`,
                        animationDuration: '0.8s',
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Stanza Content */}
              <p className="font-serif text-base md:text-lg leading-[2.1] text-kv-text whitespace-pre-line italic text-center relative z-10 font-medium">
                {post.content}
              </p>
            </div>
          </div>
        );

      case 'story':
        return (
          <div
            onClick={() => openStoryModal(post)}
            className="my-3 rounded-2xl overflow-hidden border border-kv-border/60 hover:border-kv-primary/40 transition-all duration-300 bg-kv-surface/50 shadow-sm cursor-pointer group/card"
          >
            {post.coverImage && (
              <div className="h-48 w-full relative overflow-hidden group/img">
                <img
                  src={post.coverImage}
                  alt="Story cover"
                  className="w-full h-full object-cover opacity-85 group-hover/img:scale-105 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-kv-surface via-kv-surface/30 to-transparent" />
                <span className="absolute bottom-3 left-4 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-mono border border-white/10">
                  Read Full Story
                </span>
              </div>
            )}
            <div className="px-5 pb-5 pt-3">
              {post.title && (
                <h3 className="font-serif text-xl font-bold text-kv-text mb-2 leading-tight group-hover/card:text-kv-primary transition-colors">
                  {post.title}
                </h3>
              )}
              <p className="text-kv-textMuted text-sm line-clamp-3 leading-relaxed mb-4">
                {post.content}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openStoryReader(post);
                }}
                className="inline-flex items-center gap-1.5 text-kv-primary text-sm font-semibold hover:text-kv-primaryHover transition-colors group/btn"
              >
                Continue reading
                <span className="transform group-hover/btn:translate-x-1 transition-transform duration-200">
                  →
                </span>
              </button>
            </div>
          </div>
        );

      case 'thought':
      default:
        return (
          <p className="text-kv-text text-[15px] leading-[1.8] my-3 whitespace-pre-line">
            {post.content}
          </p>
        );
    }
  };

  return (
    <article className="relative group px-5 py-5 border-b border-kv-border/40 hover:bg-kv-surface/35 transition-all duration-200">
      {/* Hover background glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-kv-primary/3 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      {/* ── Author Row ── */}
      <div className="relative z-10 flex items-start justify-between mb-1">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-10 h-10 rounded-2xl bg-kv-primary flex-shrink-0 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            {post.author.avatar ? (
              <img src={post.author.avatar} alt={post.author.name} className="w-full h-full object-cover rounded-2xl" />
            ) : (
              post.author.name.charAt(0)
            )}
          </div>

          {/* Name & Role */}
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-kv-text text-[15px] hover:text-kv-primary transition-colors cursor-pointer">
                {post.author.name}
              </span>
              {post.author.isVerified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-kv-primary flex-shrink-0" />
              )}
              <span className="text-kv-textMuted text-xs">·</span>
              <span className="text-kv-textMuted text-xs font-mono">{post.timestamp}</span>
            </div>
            <p className="text-kv-textMuted text-xs">{post.author.role}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {copied && (
            <span className="text-[11px] text-emerald-400 font-mono animate-in fade-in">
              Copied!
            </span>
          )}
          <button
            onClick={handleShare}
            className="p-1.5 rounded-xl text-kv-textMuted hover:text-kv-text hover:bg-kv-surface transition-colors"
            title="Share Quote"
          >
            <Share2 className="w-4 h-4" />
          </button>
          {isOwner && (
            <button
              onClick={() => deletePost(post.id)}
              className="p-1.5 rounded-xl text-kv-textMuted hover:text-kv-danger hover:bg-kv-danger/10 transition-colors"
              title="Delete Post"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* ── Content Area ── */}
      <div className="pl-[52px] relative z-10">
        {/* Genre badge */}
        {post.genre && (
          <span className="inline-block px-2.5 py-0.5 bg-kv-primary/10 border border-kv-primary/25 rounded-full text-[11px] text-kv-primary font-medium mb-1.5">
            {post.genre}
          </span>
        )}

        {renderContent()}

        {/* ── Interactive Action Bar ── */}
        <div className="flex items-center gap-1 mt-3 -ml-1 text-kv-textMuted text-sm">
          {/* Comments Toggle */}
          <button
            onClick={() => setShowCommentInput(!showCommentInput)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:text-sky-400 hover:bg-sky-400/10 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{post.stats?.comments || postComments.length || 0}</span>
          </button>

          {/* Reposts */}
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:text-emerald-400 hover:bg-emerald-400/10 transition-colors">
            <Repeat2 className="w-4 h-4" />
            <span>{post.stats?.reposts || 0}</span>
          </button>

          {/* Likes */}
          <button
            onClick={handleLike}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all',
              isLiked ? 'text-rose-500 bg-rose-500/10' : 'hover:text-rose-500 hover:bg-rose-500/10'
            )}
          >
            <Heart className={clsx('w-4 h-4 transition-transform', isLiked && 'fill-current scale-110')} />
            <span>{post.stats?.likes || 0}</span>
          </button>

          {/* Bookmark */}
          <button
            onClick={handleBookmark}
            className={clsx(
              'ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all',
              isBookmarked ? 'text-kv-primary bg-kv-primary/10' : 'hover:text-kv-primary hover:bg-kv-primary/10'
            )}
            title="Save"
          >
            <Bookmark className={clsx('w-4 h-4', isBookmarked && 'fill-current')} />
          </button>
        </div>

        {/* ── Expandable Comments ── */}
        {showCommentInput && (
          <div className="mt-4 pt-3 border-t border-kv-border/40 space-y-3 animate-in fade-in duration-200">
            {postComments.map((c) => (
              <div key={c.id} className="p-2.5 rounded-xl bg-kv-surface/60 border border-kv-border/50 text-xs text-kv-text">
                <span className="font-semibold text-kv-primary mr-1.5">{c.author_name || 'Author'}:</span>
                <span>{c.content}</span>
              </div>
            ))}

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment…"
                className="flex-1 bg-kv-background border border-kv-border rounded-xl px-3 py-1.5 text-xs text-kv-text placeholder-kv-textMuted focus:outline-none focus:border-kv-primary"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="px-3 py-1.5 rounded-xl bg-kv-primary text-white text-xs font-semibold disabled:opacity-40"
              >
                Reply
              </button>
            </form>
          </div>
        )}
      </div>
    </article>
  );
};

export default FeedPost;