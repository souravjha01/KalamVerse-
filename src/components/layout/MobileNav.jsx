import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Sparkles, User, PlusCircle, Compass, MessageSquare } from 'lucide-react';
import clsx from 'clsx';
import useAuthStore from '../../store/useAuthStore';
import usePostStore from '../../store/usePostStore';

const mobileNavItems = [
  { name: 'Home', path: '/home', icon: Home },
  { name: 'Explore', path: '/explore', icon: Compass },
  { name: 'Write', icon: PlusCircle, isAction: true },
  { name: 'Connect', path: '/verse-connect', icon: Sparkles },
  { name: 'Profile', path: '/profile', icon: User },
];

const MobileNav = () => {
  const { openAuthModal, isAuthenticated } = useAuthStore();
  const { openWriteModal } = usePostStore();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-kv-surface/90 backdrop-blur-xl border-t border-kv-border/60 px-5 py-2.5 flex justify-between items-center z-50 shadow-2xl">
      {mobileNavItems.map((item) => {
        if (item.isAction) {
          return (
            <button
              key={item.name}
              onClick={() => (isAuthenticated ? openWriteModal('poem') : openAuthModal())}
              className="p-3 bg-kv-primary text-white rounded-full shadow-[0_4px_16px_var(--kv-glow)] transform -translate-y-4 hover:scale-105 active:scale-95 transition-all"
              title="Write"
            >
              <item.icon className="w-6 h-6" />
            </button>
          );
        }

        return (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              clsx(
                'flex flex-col items-center gap-1 transition-all py-1 px-2 rounded-xl',
                isActive ? 'text-kv-primary font-bold' : 'text-kv-textMuted hover:text-kv-text'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight">{item.name}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default MobileNav;