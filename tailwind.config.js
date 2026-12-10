/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kv: {
          background:   'rgb(var(--kv-background) / <alpha-value>)',
          surface:      'rgb(var(--kv-surface) / <alpha-value>)',
          surfaceHover: 'rgb(var(--kv-surfaceHover) / <alpha-value>)',
          border:       'rgb(var(--kv-border) / <alpha-value>)',
          text:         'rgb(var(--kv-text) / <alpha-value>)',
          textMuted:    'rgb(var(--kv-textMuted) / <alpha-value>)',
          primary:      'rgb(var(--kv-primary) / <alpha-value>)',
          primaryHover: 'rgb(var(--kv-primaryHover) / <alpha-value>)',
          accent:       'rgb(var(--kv-accent) / <alpha-value>)',
          accentMuted:  'rgb(var(--kv-accentMuted) / <alpha-value>)',
          success:      'rgb(var(--kv-success) / <alpha-value>)',
          danger:       'rgb(var(--kv-danger) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans:    ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        serif:   ['Playfair Display', 'Georgia', 'serif'],
        cinzel:  ['Cinzel', 'Playfair Display', 'serif'],
        mono:    ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 100%)',
        'primary-gradient': 'linear-gradient(135deg, rgb(var(--kv-primary)) 0%, rgb(var(--kv-primaryHover)) 100%)',
        'accent-gradient': 'linear-gradient(135deg, rgb(var(--kv-accent)) 0%, rgb(var(--kv-primary)) 100%)',
        'aurora-gradient': 'linear-gradient(135deg, rgb(var(--kv-primary)) 0%, rgb(var(--kv-accent)) 100%)',
        'gold-gradient': 'linear-gradient(135deg, #d4a656 0%, #b88632 50%, #8f631c 100%)',
      },
      boxShadow: {
        'kv-card':       '0 4px 20px -2px rgba(0,0,0,0.25), 0 2px 6px -1px rgba(0,0,0,0.15)',
        'kv-glow':       '0 0 0 1px rgb(var(--kv-primary) / 0.3), 0 0 24px rgb(var(--kv-primary) / 0.18)',
        'kv-glow-lg':    '0 0 0 1px rgb(var(--kv-primary) / 0.4), 0 0 48px rgb(var(--kv-primary) / 0.22)',
        'kv-glow-gold':  '0 0 0 1px rgb(var(--kv-accent) / 0.4), 0 0 32px rgb(var(--kv-accent) / 0.2)',
        'kv-glass':      '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      borderRadius: {
        'xl':  '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'pulse-slow': 'pulse 8s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}