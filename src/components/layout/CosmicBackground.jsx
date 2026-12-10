import React from 'react';
import useThemeStore from '../../store/useThemeStore';

const CosmicBackground = () => {
  const { theme } = useThemeStore();

  const topGlow =
    theme === 'velvet'
      ? 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(225, 29, 72, 0.11), transparent)'
      : theme === 'parchment'
      ? 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(16, 185, 129, 0.10), transparent)'
      : theme === 'amber'
      ? 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(234, 88, 12, 0.11), transparent)'
      : theme === 'aurora'
      ? 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(37, 99, 235, 0.06), transparent)'
      : 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(47, 129, 247, 0.10), transparent)';

  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden transition-opacity duration-500">
      {/* Subtle top-edge ambient spotlight (Linear / Vercel style) */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: topGlow }}
      />
    </div>
  );
};

export default CosmicBackground;
