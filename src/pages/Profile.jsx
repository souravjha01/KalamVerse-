import React, { useState } from 'react';
import { MapPin, Link as LinkIcon, Calendar, Edit3, Share2, Book, Award, Sparkles, CheckCircle2, ShieldCheck, Feather } from 'lucide-react';
import clsx from 'clsx';
import FeedPost from '../components/feed/FeedPost';
import useAuthStore from '../store/useAuthStore';
import usePostStore from '../store/usePostStore';

const manuscripts = [
  {
    title: 'Echoes of Syntax',
    genre: 'Cyberpunk & Sci-Fi Novel',
    wordCount: '84,500 words',
    status: 'Ready for Publishing',
    statusColor: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    summary: 'A disillusioned neural programmer discovers that unauthorized memories circulating on the black market are lines of code designed to dismantle corporate reality.',
  },
  {
    title: 'Soliloquies of the Electric Rain',
    genre: 'Poetry Collection',
    wordCount: '48 poems',
    status: 'Under Editorial Consideration',
    statusColor: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    summary: 'An exploration of human solitude within high-density neon megacities, framed through classical Japanese haiku and cyberpunk free verse.',
  },
];

const achievements = [
  {
    icon: Award,
    title: 'Inkwell Laureate 2026',
    desc: 'Awarded for exceptional worldbuilding in speculative fiction.',
  },
  {
    icon: Sparkles,
    title: 'Publisher Verified',
    desc: 'Manuscripts certified by independent literary editors.',
  },
  {
    icon: Feather,
    title: '10K Reader Applauds',
    desc: 'Verses shared and recited across 40+ countries.',
  },
];

const Profile = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { posts } = usePostStore();
  const [activeTab, setActiveTab] = useState('posts');

  const displayUser = isAuthenticated && user ? user : {
    name: 'Sourav Jha',
    username: '@sourav_kalam',
    role: 'Author & Full Stack Architect',
    isVerified: true,
    avatar: 'SJ',
  };

  // Filter posts created by this user
  const userPosts = posts.filter(
    (p) => p.author?.name === displayUser.name || p.author?.username === displayUser.username
  );

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto border-r border-kv-border/50 bg-kv-background pb-24 transition-colors">
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-md border-b border-kv-border/50 px-6 py-4 flex items-center justify-between transition-colors">
        <div>
          <h1 className="text-xl font-serif font-bold text-kv-text flex items-center gap-1.5">
            {displayUser.name}
            {displayUser.isVerified && <CheckCircle2 className="w-4 h-4 text-kv-primary" />}
          </h1>
          <span className="text-xs text-kv-textMuted font-mono">Author profile</span>
        </div>
        <button className="p-2 text-kv-textMuted hover:text-kv-text transition-colors rounded-xl hover:bg-kv-surface border border-kv-border/50">
          <Share2 className="w-4 h-4" />
        </button>
      </header>

      {/* ── Cinematic Profile Banner ── */}
      <div className="h-52 w-full relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgb(var(--kv-surface)) 0%, rgb(var(--kv-background)) 50%, rgb(var(--kv-surfaceHover)) 100%)' }}>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at top right, rgb(var(--kv-primary) / 0.25), transparent 70%)' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at bottom left, rgb(var(--kv-primary) / 0.12), transparent 60%)' }} />
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center mix-blend-screen" />
        <div className="absolute bottom-3 right-6 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white/80 text-[11px] font-mono">
          Verified Creator
        </div>
      </div>

      {/* ── Avatar & Action Header ── */}
      <div className="relative flex justify-end px-6 pt-4 h-16">
        <div className="absolute -top-16 left-6 p-1.5 bg-kv-background rounded-3xl z-10 transition-colors">
          <div className="w-28 h-28 rounded-2xl bg-kv-primary flex items-center justify-center text-3xl text-white font-bold border-2 border-kv-surface shadow-2xl">
            {displayUser.avatar || 'SJ'}
          </div>
        </div>

        <button className="flex items-center gap-2 px-4 h-10 bg-kv-surface border border-kv-border hover:bg-kv-surfaceHover text-kv-text rounded-xl font-semibold text-xs transition-colors shadow-sm">
          <Edit3 className="w-3.5 h-3.5" />
          Edit Folio
        </button>
      </div>

      {/* ── Profile Bio & Meta ── */}
      <div className="px-6 mt-3">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-serif font-bold text-kv-text leading-tight">
            {displayUser.name}
          </h2>
          <ShieldCheck className="w-4 h-4 text-kv-primary" title="Verified Author" />
        </div>
        <p className="text-kv-textMuted text-xs font-mono">{displayUser.username} · {displayUser.role}</p>

        <p className="text-kv-text mt-3 text-sm leading-relaxed max-w-xl">
          Weaving high-concept speculative fiction and contemplative verse. Exploring the boundary where code meets consciousness and rhythm meets philosophy.
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-xs text-kv-textMuted">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>New Delhi & Worldwide</span>
          </div>
          <div className="flex items-center gap-1">
            <LinkIcon className="w-3.5 h-3.5" />
            <a href="#" className="text-kv-primary hover:underline">kalamverse.com/author</a>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Joined 2026</span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-6 mt-4 text-xs border-y border-kv-border/40 py-3">
          <div>
            <span className="text-sm font-bold text-kv-text mr-1">3</span>
            <span className="text-kv-textMuted">Manuscripts</span>
          </div>
          <div>
            <span className="text-sm font-bold text-kv-text mr-1">14.2K</span>
            <span className="text-kv-textMuted">Folio Reads</span>
          </div>
          <div>
            <span className="text-sm font-bold text-kv-text mr-1">1.8K</span>
            <span className="text-kv-textMuted">Bookmarks</span>
          </div>
          <div>
            <span className="text-sm font-bold text-emerald-400 mr-1">4</span>
            <span className="text-kv-textMuted">Publisher Inquiries</span>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex w-full mt-4 border-b border-kv-border/50">
        {[
          { id: 'posts',  label: 'Posts' },
          { id: 'folio',  label: 'Works' },
          { id: 'awards', label: 'Badges' },
          { id: 'about',  label: 'About' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'flex-1 py-3 text-xs sm:text-sm font-semibold transition-all relative text-center',
              activeTab === tab.id ? 'text-kv-text font-bold' : 'text-kv-textMuted hover:bg-kv-surfaceHover/50'
            )}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-kv-primary rounded-t-full shadow-[0_-2px_10px_var(--kv-glow)]" />
            )}
          </button>
        ))}
      </div>

      {/* ── Tab Content ── */}
      <div className="min-h-[400px]">
        {activeTab === 'posts' && (
          <div>
            {userPosts.length > 0 ? (
              userPosts.map((post) => <FeedPost key={post.id} post={post} />)
            ) : (
              <div className="py-14 text-center text-kv-textMuted">
                <Feather className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="font-serif italic text-sm">No stanzas published yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'folio' && (
          <div className="p-6 space-y-4">
            {manuscripts.map((m) => (
              <div
                key={m.title}
                className="p-5 rounded-2xl border border-kv-border bg-kv-surface/60 hover:border-kv-primary/50 transition-all shadow-sm group"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-12 bg-kv-primary rounded-lg flex items-center justify-center text-white shadow-md">
                      <Book className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-base text-kv-text group-hover:text-kv-primary transition-colors">
                        {m.title}
                      </h3>
                      <p className="text-xs text-kv-textMuted">{m.genre} · {m.wordCount}</p>
                    </div>
                  </div>
                  <span className={clsx('px-2.5 py-1 rounded-full text-[10px] font-semibold border', m.statusColor)}>
                    {m.status}
                  </span>
                </div>

                <p className="text-xs text-kv-textMuted leading-relaxed mb-4 mt-2">
                  {m.summary}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-kv-border/40">
                  <span className="text-[11px] text-kv-textMuted font-mono">Copyright protected</span>
                  <button className="px-3.5 py-1.5 rounded-xl bg-kv-surface border border-kv-border text-xs font-semibold text-kv-text hover:bg-kv-primary hover:text-white transition-all">
                    View Folio Excerpt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'awards' && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {achievements.map((ach) => {
              const Icon = ach.icon;
              return (
                <div
                  key={ach.title}
                  className="p-4 rounded-2xl border border-kv-border bg-kv-surface/60 text-center flex flex-col items-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-kv-primary/10 border border-kv-primary/30 flex items-center justify-center text-kv-primary mb-3 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-kv-text mb-1">{ach.title}</h4>
                  <p className="text-[11px] text-kv-textMuted leading-relaxed">{ach.desc}</p>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'about' && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-base font-serif font-bold text-kv-text mb-2">Artistic Statement</h3>
              <p className="text-xs sm:text-sm text-kv-textMuted leading-relaxed">
                I explore how technology shapes emotion and narrative structure. Every piece begins with an existential inquiry: what remains human when everything around us is simulated?
              </p>
            </div>

            <div>
              <h3 className="text-base font-serif font-bold text-kv-text mb-2">Publishing & Representation Status</h3>
              <p className="text-xs sm:text-sm text-kv-textMuted leading-relaxed">
                Currently open to traditional print offers and audio serialization rights. Represented across digital distribution platforms through KalamVerse VerseConnect.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;