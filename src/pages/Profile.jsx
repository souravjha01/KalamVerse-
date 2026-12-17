import React, { useState, useEffect } from 'react';
import { MapPin, Link as LinkIcon, Calendar, Edit3, Share2, Book, CheckCircle2, Feather, X, Check } from 'lucide-react';
import clsx from 'clsx';
import FeedPost from '../components/feed/FeedPost';
import useAuthStore from '../store/useAuthStore';
import usePostStore from '../store/usePostStore';

const Profile = () => {
  const { user, isAuthenticated, openAuthModal, updateProfile } = useAuthStore();
  const { posts, fetchPosts } = usePostStore();
  const [activeTab, setActiveTab] = useState('posts');
  const [isEditing, setIsEditing] = useState(false);
  const [copiedProfile, setCopiedProfile] = useState(false);

  // Edit Profile Form State
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (posts.length === 0) fetchPosts('all');
  }, [posts.length, fetchPosts]);

  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center max-w-2xl mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-kv-surface border border-kv-border flex items-center justify-center mb-4">
          <Feather className="w-6 h-6 text-kv-primary" />
        </div>
        <h2 className="text-xl font-serif font-bold text-kv-text mb-2">Sign in to view your profile</h2>
        <p className="text-sm text-kv-textMuted mb-6 max-w-sm">
          Create an author or publisher account to publish works, manage stories, and connect with readers.
        </p>
        <button onClick={openAuthModal} className="kv-btn-primary px-6 py-2.5 text-sm">
          Sign In / Create Account
        </button>
      </div>
    );
  }

  const displayUser = user;
  const userPosts = posts.filter(
    (p) => p.author?.id === displayUser.id || p.author?.username === displayUser.username
  );

  const openEditModal = () => {
    setName(displayUser.name || '');
    setRole(displayUser.role || '');
    setBio(displayUser.bio || '');
    setLocation(displayUser.location || '');
    setWebsite(displayUser.website || '');
    setSaveError('');
    setIsEditing(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await updateProfile({ name, role, bio, location, website });
      setIsEditing(false);
    } catch (err) {
      setSaveError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleShareProfile = () => {
    navigator.clipboard?.writeText?.(window.location.href);
    setCopiedProfile(true);
    setTimeout(() => setCopiedProfile(false), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto border-r border-kv-border/50 bg-kv-background pb-24 transition-colors">
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-20 bg-kv-background/85 backdrop-blur-md border-b border-kv-border/50 px-6 py-4 flex items-center justify-between transition-colors">
        <div>
          <h1 className="text-xl font-serif font-bold text-kv-text flex items-center gap-1.5">
            {displayUser.name}
            {displayUser.isVerified && <CheckCircle2 className="w-4 h-4 text-kv-primary" />}
          </h1>
          <span className="text-xs text-kv-textMuted font-mono">{displayUser.role}</span>
        </div>
        <button
          onClick={handleShareProfile}
          className="flex items-center gap-1.5 px-3 py-2 text-kv-textMuted hover:text-kv-text transition-colors rounded-xl hover:bg-kv-surface border border-kv-border/50 text-xs"
        >
          {copiedProfile ? <Check className="w-3.5 h-3.5 text-kv-success" /> : <Share2 className="w-4 h-4" />}
          {copiedProfile && <span>Copied</span>}
        </button>
      </header>

      {/* ── Profile Banner ── */}
      <div
        className="h-44 w-full relative overflow-hidden"
        style={{
          background:
            'linear-gradient(135deg, rgb(var(--kv-surface)) 0%, rgb(var(--kv-background)) 55%, rgb(var(--kv-surfaceHover)) 100%)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle at top right, rgb(var(--kv-primary) / 0.22), transparent 70%)',
          }}
        />
      </div>

      {/* ── Avatar & Action Header ── */}
      <div className="relative flex justify-end px-6 pt-4 h-16">
        <div className="absolute -top-16 left-6 p-1.5 bg-kv-background rounded-3xl z-10 transition-colors">
          <div className="w-28 h-28 rounded-2xl bg-kv-primary flex items-center justify-center text-3xl text-white font-bold border-2 border-kv-surface shadow-2xl">
            {displayUser.avatar || displayUser.name?.charAt(0) || 'A'}
          </div>
        </div>

        <button
          onClick={openEditModal}
          className="flex items-center gap-2 px-4 h-10 bg-kv-surface border border-kv-border hover:bg-kv-surfaceHover text-kv-text rounded-xl font-semibold text-xs transition-colors shadow-sm"
        >
          <Edit3 className="w-3.5 h-3.5" />
          Edit Profile
        </button>
      </div>

      {/* ── Bio & Stats ── */}
      <div className="px-6 pt-3 pb-2">
        <h2 className="text-2xl font-serif font-bold text-kv-text flex items-center gap-2">
          {displayUser.name}
          {displayUser.isVerified && <CheckCircle2 className="w-4 h-4 text-kv-primary" />}
        </h2>
        <p className="text-kv-textMuted text-xs font-mono">{displayUser.username} · {displayUser.role}</p>

        <p className="text-kv-text mt-3 text-sm leading-relaxed max-w-xl">
          {displayUser.bio || 'Literary creator on KalamVerse.'}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-xs text-kv-textMuted">
          {displayUser.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{displayUser.location}</span>
            </div>
          )}
          {displayUser.website && (
            <div className="flex items-center gap-1">
              <LinkIcon className="w-3.5 h-3.5" />
              <a href={displayUser.website} target="_blank" rel="noreferrer" className="text-kv-primary hover:underline">
                {displayUser.website}
              </a>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Joined {displayUser.joinedDate || '2026'}</span>
          </div>
        </div>

        <div className="flex gap-6 mt-4 pt-3 border-t border-kv-border/40 text-xs">
          <div>
            <span className="text-sm font-bold text-kv-text mr-1">{userPosts.length}</span>
            <span className="text-kv-textMuted">Published Works</span>
          </div>
          <div>
            <span className="text-sm font-bold text-kv-text mr-1">{displayUser.followersCount || 0}</span>
            <span className="text-kv-textMuted">Connections</span>
          </div>
          <div>
            <span className="text-sm font-bold text-kv-primary mr-1">
              {userPosts.filter((p) => p.type === 'story').length}
            </span>
            <span className="text-kv-textMuted">Stories</span>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex w-full mt-4 border-b border-kv-border/50">
        {[
          { id: 'posts', label: 'Posts' },
          { id: 'folio', label: 'Stories' },
          { id: 'about', label: 'About' },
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
                <p className="font-serif italic text-sm">No works published yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'folio' && (
          <div className="p-6 space-y-4">
            {userPosts.filter((p) => p.type === 'story').length > 0 ? (
              userPosts
                .filter((p) => p.type === 'story')
                .map((m) => <FeedPost key={m.id} post={m} />)
            ) : (
              <div className="py-12 text-center text-kv-textMuted">
                <Book className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="font-serif italic text-sm">No stories published yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'about' && (
          <div className="p-6 space-y-4">
            <div>
              <h3 className="text-base font-serif font-bold text-kv-text mb-2">Bio</h3>
              <p className="text-xs sm:text-sm text-kv-textMuted leading-relaxed">
                {displayUser.bio || 'No bio added yet.'}
              </p>
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-kv-text mb-1">Role</h3>
              <p className="text-xs sm:text-sm text-kv-textMuted">{displayUser.role}</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Edit Profile Modal ── */}
      {isEditing && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-kv-surface border border-kv-border rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-kv-border">
              <h3 className="font-serif text-lg font-bold text-kv-text">Edit Profile</h3>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-full text-kv-textMuted hover:text-kv-text hover:bg-kv-surfaceHover"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-6 space-y-3.5">
              <div>
                <label className="text-[11px] font-mono uppercase text-kv-textMuted block mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-kv-background border border-kv-border rounded-xl px-3.5 py-2 text-sm text-kv-text focus:outline-none focus:border-kv-primary"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-kv-textMuted block mb-1">Role / Title</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Poet & Speculative Writer"
                  className="w-full bg-kv-background border border-kv-border rounded-xl px-3.5 py-2 text-sm text-kv-text focus:outline-none focus:border-kv-primary"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-kv-textMuted block mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-kv-background border border-kv-border rounded-xl px-3.5 py-2 text-sm text-kv-text focus:outline-none focus:border-kv-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono uppercase text-kv-textMuted block mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="New Delhi, India"
                    className="w-full bg-kv-background border border-kv-border rounded-xl px-3.5 py-2 text-sm text-kv-text focus:outline-none focus:border-kv-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-kv-textMuted block mb-1">Website</label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-kv-background border border-kv-border rounded-xl px-3.5 py-2 text-sm text-kv-text focus:outline-none focus:border-kv-primary"
                  />
                </div>
              </div>

              {saveError && (
                <p className="text-xs text-kv-danger bg-kv-danger/10 border border-kv-danger/30 rounded-xl px-3 py-2">
                  {saveError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="kv-btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="kv-btn-primary px-5 py-2 text-xs">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
