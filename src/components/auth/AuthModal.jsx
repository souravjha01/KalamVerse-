import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, PenTool, Mail, Lock, Briefcase, AtSign, Sparkles, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';
import useAuthStore from '../../store/useAuthStore';

const AuthModal = () => {
  const { isAuthModalOpen, closeAuthModal, login } = useAuthStore();
  const [isLogin, setIsLogin] = useState(false);
  const [accountType, setAccountType] = useState('author'); // 'author' | 'publisher'
  
  // Real Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanUsername = username.startsWith('@')
      ? username
      : `@${(username || name || 'creator').replace(/\s+/g, '').toLowerCase()}`;

    const realUserData = {
      name: name.trim() || 'Sourav Jha',
      username: cleanUsername,
      email: email.trim(),
      type: accountType,
      role: accountType === 'publisher' ? 'Independent Publishing Imprint' : 'Author & Literary Creator',
      bio: bio.trim() || 'Storyteller creating universes on KalamVerse.',
      avatar: (name.trim() || 'A').charAt(0).toUpperCase(),
      isVerified: true,
      followersCount: 1,
      followingCount: 3,
    };

    login(realUserData, 'real_jwt_token_sample_' + Date.now());
    closeAuthModal();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
          className="absolute inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', duration: 0.45 }}
          className="relative w-full max-w-md bg-kv-surface border border-kv-border rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-5 border-b border-kv-border/60 bg-gradient-to-r from-kv-surface via-kv-surface to-kv-surfaceHover">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-kv-primary/15 rounded-2xl flex items-center justify-center text-kv-primary border border-kv-primary/30 shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-kv-text font-bold leading-tight">
                  {isLogin ? 'Welcome back' : 'Join KalamVerse'}
                </h2>
                <p className="text-xs text-kv-textMuted font-mono">
                  {isLogin ? 'Sign in to your account' : 'Create your account'}
                </p>
              </div>
            </div>
            <button
              onClick={closeAuthModal}
              className="p-1.5 rounded-full text-kv-textMuted hover:text-kv-text hover:bg-kv-surfaceHover transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            {/* Account Type Switcher */}
            <div className="flex bg-kv-background rounded-2xl p-1 border border-kv-border">
              <button
                type="button"
                onClick={() => setAccountType('author')}
                className={clsx(
                  'flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-xl transition-all',
                  accountType === 'author'
                    ? 'bg-kv-surface text-kv-primary border border-kv-border shadow-sm'
                    : 'text-kv-textMuted hover:text-kv-text'
                )}
              >
                <PenTool className="w-3.5 h-3.5" /> Author & Poet
              </button>
              <button
                type="button"
                onClick={() => setAccountType('publisher')}
                className={clsx(
                  'flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-xl transition-all',
                  accountType === 'publisher'
                    ? 'bg-kv-surface text-kv-primary border border-kv-border shadow-sm'
                    : 'text-kv-textMuted hover:text-kv-text'
                )}
              >
                <Briefcase className="w-3.5 h-3.5" /> Publisher Imprint
              </button>
            </div>

            {/* Real Full Name / Pen Name */}
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[11px] text-kv-textMuted uppercase tracking-wider font-semibold font-mono">
                  {accountType === 'author' ? 'Author / Pen Name' : 'Publishing House / Imprint Name'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!username) {
                      setUsername(`@${e.target.value.replace(/\s+/g, '').toLowerCase()}`);
                    }
                  }}
                  placeholder={accountType === 'author' ? 'e.g., Sourav Jha' : 'e.g., Orbit Literary Press'}
                  className="w-full bg-kv-background border border-kv-border rounded-xl px-4 py-2.5 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary transition-colors"
                />
              </div>
            )}

            {/* Username */}
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[11px] text-kv-textMuted uppercase tracking-wider font-semibold font-mono">
                  Public Handle
                </label>
                <div className="relative">
                  <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-kv-textMuted" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@sourav_kalam"
                    className="w-full bg-kv-background border border-kv-border rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1">
              <label className="text-[11px] text-kv-textMuted uppercase tracking-wider font-semibold font-mono">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-kv-textMuted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="author@kalamverse.com"
                  className="w-full bg-kv-background border border-kv-border rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-[11px] text-kv-textMuted uppercase tracking-wider font-semibold font-mono">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-kv-textMuted" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-kv-background border border-kv-border rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary transition-colors"
                />
              </div>
            </div>

            {/* Optional Bio */}
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[11px] text-kv-textMuted uppercase tracking-wider font-semibold font-mono">
                  Short Literary Bio
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Writing speculative fiction, dark poetry, and world-building..."
                  className="w-full bg-kv-background border border-kv-border rounded-xl px-3.5 py-2 text-xs text-kv-text focus:outline-none focus:border-kv-primary resize-none"
                />
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="kv-btn-primary mt-2 w-full py-3 rounded-2xl flex items-center justify-center gap-2 text-sm"
            >
              <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>

            {/* Switch Mode */}
            <div className="text-center mt-2">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-xs text-kv-textMuted hover:text-kv-primary transition-colors"
              >
                {isLogin ? "New to KalamVerse? Create an account" : "Already have an account? Sign in here"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;