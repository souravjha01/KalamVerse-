import { create } from 'zustand';

export const THEMES = [
  {
    id: 'cosmic',
    name: 'GitHub Dark',
    subtitle: 'Neutral slate with cobalt blue',
    dot: 'bg-blue-500',
    type: 'dark',
  },
  {
    id: 'velvet',
    name: 'Oceanic Navy',
    subtitle: 'Deep navy blue with sky accent',
    dot: 'bg-sky-400',
    type: 'dark',
  },
  {
    id: 'parchment',
    name: 'Warm Espresso',
    subtitle: 'Rich espresso brown with gold',
    dot: 'bg-amber-500',
    type: 'dark',
  },
  {
    id: 'amber',
    name: 'Forest Pine',
    subtitle: 'Deep pine green with emerald',
    dot: 'bg-emerald-500',
    type: 'dark',
  },
  {
    id: 'aurora',
    name: 'Pure Daylight',
    subtitle: 'Clean white & slate light mode',
    dot: 'bg-blue-600',
    type: 'light',
  },
];

export const applyThemeToDom = (themeId) => {
  if (typeof window === 'undefined') return;
  const root = window.document.documentElement;
  THEMES.forEach((t) => {
    root.classList.remove(`theme-${t.id}`);
  });
  root.classList.remove('dark', 'light');

  root.classList.add(`theme-${themeId}`);
  const activeThemeObj = THEMES.find((t) => t.id === themeId);
  if (activeThemeObj?.type === 'light') {
    root.classList.add('light');
  } else {
    root.classList.add('dark');
  }
  root.setAttribute('data-theme', themeId);
};

const getInitialTheme = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('kalamverse-theme');
    if (saved && THEMES.some((t) => t.id === saved)) {
      applyThemeToDom(saved);
      return saved;
    }
    applyThemeToDom('cosmic');
  }
  return 'cosmic';
};

const useThemeStore = create((set, get) => ({
  theme: getInitialTheme(),

  setTheme: (newTheme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('kalamverse-theme', newTheme);
    }
    applyThemeToDom(newTheme);
    set({ theme: newTheme });
  },

  cycleTheme: () => {
    const current = get().theme;
    const currentIndex = THEMES.findIndex((t) => t.id === current);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    const nextTheme = THEMES[nextIndex].id;
    get().setTheme(nextTheme);
  },

  // Backward compatibility
  toggleTheme: () => {
    const current = get().theme;
    const target = current === 'aurora' ? 'cosmic' : 'aurora';
    get().setTheme(target);
  },
}));

export default useThemeStore;
