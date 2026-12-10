import React, { useState, useRef, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Sparkles, MessageSquare, Bell, User, Feather, LogOut, LogIn, Palette, Compass, PenLine, Check } from 'lucide-react';
import clsx from 'clsx';
import useAuthStore from '../../store/useAuthStore';
import useThemeStore, { THEMES } from '../../store/useThemeStore';
import usePostStore from '../../store/usePostStore';

const navItems = [
  { name: 'Home',          path: '/home',          icon: Home },
  { name: 'Explore',       path: '/explore',        icon: Compass },
  { name: 'VerseConnect',  path: '/verse-connect',  icon: Sparkles, highlight: true },
  { name: 'Messages',      path: '/messages',       icon: MessageSquare, badge: 1 },
  { name: 'Notifications', path: '/notifications',  icon: Bell, badge: 2 },
  { name: 'Profile',       path: '/profile',        icon: User },
];

const LeftSidebar = () => {
  const { isAuthenticated, user, openAuthModal, logoutMock } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { openWriteModal } = usePostStore();
  const [showThemePicker, setShowThemePicker] = useState(false);
  const themePickerRef = useRef(null);

  useEffect(() => {
    if (!showThemePicker) return;
    const handleClickOutside = (e) => {
      if (themePickerRef.current && !themePickerRef.current.contains(e.target)) {
        setShowThemePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showThemePicker]);

  return (
    <aside className="h-screen sticky top-0 py-6 pr-4 flex flex-col z-30">
      {/* ── Logo ── */}
      <NavLink to="/home" className="flex items-center gap-3 px-3 mb-8 group">
        <div className="w-10 h-10 bg-kv-primary rounded-2xl flex items-center justify-center flex-shrink-0 shadow-[0_4px_14px_var(--kv-glow)] group-hover:scale-105 transition-transform duration-300">
          <Feather className="text-white w-5 h-5" />
        </div>
        <div className="hidden lg:block">
          <span className="text-2xl font-serif font-bold text-kv-text tracking-tight flex items-center">
            Kalam<span className="text-kv-primary">Verse</span>
          </span>
          <p className="text-[10px] text-kv-textMuted font-mono uppercase tracking-widest leading-none">
            for writers & readers
          </p>
        </div>
      </NavLink>

      {/* ── Navigation ── */}
      <nav className="flex-1 flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              clsx(
                'relative flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all duration-200 group text-[15px]',
                isActive
                  ? 'bg-kv-primary/15 text-kv-primary font-semibold shadow-sm'
                  : 'text-kv-textMuted hover:text-kv-text hover:bg-kv-surfaceHover/80'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Left glowing accent line */}
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-kv-primary rounded-r-full shadow-[0_0_10px_var(--kv-glow)]" />
                  )}
                  <item.icon
                    className={clsx(
                      'w-5 h-5 flex-shrink-0 transition-transform duration-200',
                      !isActive && 'group-hover:scale-110',
                      item.highlight && !isActive && 'text-amber-400'
                    )}
                  />
                  <span className="hidden lg:block truncate">{item.name}</span>
                </div>

                {/* Badge if present */}
                {item.badge && (
                  <span className="hidden lg:flex items-center justify-center px-2 py-0.5 text-[11px] font-bold rounded-full bg-kv-primary text-white shadow-sm">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

        {/* ── Write / Kalam Studio Button ── */}
        <button
          onClick={() => (isAuthenticated ? openWriteModal('poem') : openAuthModal())}
          className="mt-4 flex items-center justify-center lg:justify-start gap-3 px-3.5 py-3 rounded-2xl font-semibold text-white text-[15px] kv-btn-primary"
        >
          <PenLine className="w-5 h-5 flex-shrink-0" />
          <span className="hidden lg:block font-serif tracking-wide">Write</span>
        </button>
      </nav>

      {/* ── Bottom Controls ── */}
      <div ref={themePickerRef} className="mt-auto pt-4 border-t border-kv-border/50 flex flex-col gap-1 relative">
        {/* Theme Picker Dropdown */}
        {showThemePicker && (
          <div className="absolute bottom-16 left-0 w-64 bg-kv-surface border border-kv-border rounded-2xl shadow-2xl p-3 z-50">
            <div className="text-[11px] font-semibold text-kv-textMuted uppercase tracking-wider px-2 py-1 mb-1 font-mono">
              Appearance
            </div>
            <div className="space-y-1">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTheme(t.id);
                    setShowThemePicker(false);
                  }}
                  className={clsx(
                    'w-full flex items-center justify-between p-2 rounded-xl text-xs transition-all text-left',
                    theme === t.id
                      ? 'bg-kv-primary/15 text-kv-primary font-bold'
                      : 'text-kv-text hover:bg-kv-surfaceHover'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={clsx('w-3 h-3 rounded-full', t.dot)} />
                    <div>
                      <p className="font-semibold leading-none">{t.name}</p>
                      <p className="text-[10px] text-kv-textMuted mt-0.5 leading-none">{t.subtitle}</p>
                    </div>
                  </div>
                  {theme === t.id && <Check className="w-3.5 h-3.5 text-kv-primary" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Theme Button */}
        <button
          onClick={() => setShowThemePicker(!showThemePicker)}
          className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl hover:bg-kv-surfaceHover transition-colors text-kv-textMuted hover:text-kv-text group text-[15px]"
          title="Switch Theme"
        >
          <Palette className="w-5 h-5 group-hover:rotate-45 transition-transform duration-300 text-kv-primary" />
          <span className="hidden lg:block font-medium">Theme Style</span>
        </button>

        {/* Auth Profile / Login */}
        {isAuthenticated ? (
          <div className="flex items-center justify-between p-2 rounded-2xl hover:bg-kv-surfaceHover transition-colors cursor-pointer group mt-1 border border-transparent hover:border-kv-border/50">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-kv-primary flex flex-shrink-0 items-center justify-center text-white font-bold text-sm shadow-sm">
                {user?.avatar}
              </div>
              <div className="hidden lg:block overflow-hidden">
                <p className="text-kv-text text-sm font-semibold truncate leading-tight">{user?.name}</p>
                <p className="text-kv-textMuted text-xs truncate">{user?.username}</p>
              </div>
            </div>
            <button
              onClick={logoutMock}
              className="hidden lg:flex items-center p-1.5 rounded-lg text-kv-textMuted hover:text-kv-danger hover:bg-red-500/10 transition-colors"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={openAuthModal}
            className="flex items-center justify-center lg:justify-start gap-3 px-3.5 py-2.5 rounded-2xl border border-kv-border hover:bg-kv-surfaceHover hover:border-kv-primary/40 transition-all text-kv-textMuted hover:text-kv-text mt-1"
          >
            <LogIn className="w-5 h-5 flex-shrink-0" />
            <span className="hidden lg:block font-medium text-[14px]">Sign In</span>
          </button>
        )}
      </div>
    </aside>
  );
};

export default LeftSidebar;