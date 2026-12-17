import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, PenTool, Mail, Lock, Briefcase, AtSign, Sparkles, CheckCircle2, KeyRound, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import useAuthStore from '../../store/useAuthStore';
import { authApi } from '../../api/client';

const AuthModal = () => {
  const { isAuthModalOpen, closeAuthModal, login } = useAuthStore();
  const [isLogin, setIsLogin] = useState(true);
  const [accountType, setAccountType] = useState('author'); // 'author' | 'publisher'

  // Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');

  // Registration OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthModalOpen) return null;

  const resetOtpState = () => {
    setOtpSent(false);
    setOtp('');
    setStatusMsg('');
    setError('');
  };

  const handleSendRegisterOtp = async () => {
    setError('');
    setStatusMsg('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await authApi.sendOtp(email.trim(), 'register');
      setOtpSent(true);
      setStatusMsg(res.message || `Verification OTP sent to ${email.trim()}`);
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Check backend and SMTP settings.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');

    // Create Account: Step 1 sends OTP to email, Step 2 verifies OTP & registers
    if (!isLogin && !otpSent) {
      await handleSendRegisterOtp();
      return;
    }

    setIsSubmitting(true);
    try {
      let res;
      if (isLogin) {
        // Sign In: Email + Password
        res = await authApi.login(email.trim(), password);
      } else {
        const cleanUsername = username.startsWith('@')
          ? username.trim()
          : `@${(username || name || 'creator').replace(/\s+/g, '').toLowerCase()}`;
        res = await authApi.register({
          name: name.trim(),
          username: cleanUsername,
          email: email.trim(),
          password,
          otp: otp.trim(),
          type: accountType,
          bio: bio.trim(),
        });
      }
      login(res.user, res.token);
      resetOtpState();
      closeAuthModal();
    } catch (err) {
      setError(err.message || 'Authentication failed. Make sure the backend server is running.');
    } finally {
      setIsSubmitting(false);
    }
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
          className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-kv-surface border border-kv-border rounded-3xl shadow-2xl"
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
                  {isLogin ? 'Sign in with your email & password' : 'Verify your email with OTP to create account'}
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
            {!isLogin && (
              <div className="flex bg-kv-background rounded-2xl p-1 border border-kv-border">
                <button
                  type="button"
                  disabled={otpSent}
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
                  disabled={otpSent}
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
            )}

            {/* Full Name / Pen Name */}
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[11px] text-kv-textMuted uppercase tracking-wider font-semibold font-mono">
                  {accountType === 'author' ? 'Author / Pen Name' : 'Publishing House / Imprint Name'}
                </label>
                <input
                  type="text"
                  required
                  disabled={otpSent}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!username) {
                      setUsername(`@${e.target.value.replace(/\s+/g, '').toLowerCase()}`);
                    }
                  }}
                  placeholder={accountType === 'author' ? 'e.g., Aarav Sharma' : 'e.g., Orbit Literary Press'}
                  className="w-full bg-kv-background border border-kv-border rounded-xl px-4 py-2.5 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary transition-colors disabled:opacity-60"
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
                    disabled={otpSent}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@your_handle"
                    className="w-full bg-kv-background border border-kv-border rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary transition-colors disabled:opacity-60"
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
                  disabled={!isLogin && otpSent}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-kv-background border border-kv-border rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary transition-colors disabled:opacity-60"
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
                  disabled={!isLogin && otpSent}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-kv-background border border-kv-border rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-kv-text focus:outline-none focus:border-kv-primary transition-colors disabled:opacity-60"
                />
              </div>
            </div>

            {/* Optional Bio */}
            {!isLogin && !otpSent && (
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

            {/* 6-Digit Email OTP Input (only during Create Account after OTP is sent) */}
            {!isLogin && otpSent && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-kv-textMuted uppercase tracking-wider font-semibold font-mono">
                    Enter 6-Digit Email OTP
                  </label>
                  <button
                    type="button"
                    onClick={handleSendRegisterOtp}
                    disabled={isSubmitting}
                    className="flex items-center gap-1 text-[11px] text-kv-primary hover:underline font-medium"
                  >
                    <RefreshCw className="w-3 h-3" /> Resend OTP
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-kv-primary" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="w-full bg-kv-background border border-kv-primary/60 rounded-xl pl-9 pr-4 py-2.5 text-sm tracking-[0.35em] font-mono font-bold text-kv-text focus:outline-none focus:border-kv-primary transition-colors"
                  />
                </div>
              </div>
            )}

            {statusMsg && (
              <div className="px-3.5 py-2.5 rounded-xl bg-kv-success/10 border border-kv-success/30 text-kv-success text-xs font-medium">
                {statusMsg}
              </div>
            )}

            {error && (
              <div className="px-3.5 py-2.5 rounded-xl bg-kv-danger/10 border border-kv-danger/30 text-kv-danger text-xs font-medium">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="kv-btn-primary mt-1 w-full py-3 rounded-2xl flex items-center justify-center gap-2 text-sm disabled:opacity-60"
            >
              <span>
                {isSubmitting
                  ? 'Please wait...'
                  : isLogin
                  ? 'Sign In'
                  : otpSent
                  ? 'Verify OTP & Create Account'
                  : 'Send Verification OTP'}
              </span>
              <CheckCircle2 className="w-4 h-4" />
            </button>

            {/* Switch Mode */}
            <div className="text-center mt-1">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  resetOtpState();
                }}
                className="text-xs text-kv-textMuted hover:text-kv-primary transition-colors"
              >
                {isLogin ? 'New to KalamVerse? Create an account' : 'Already have an account? Sign in here'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;
