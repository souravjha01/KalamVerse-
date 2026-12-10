import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Feather } from 'lucide-react';

// Literary words that quietly drift in the background
const FLOATING_WORDS = [
  'verse', 'prose', 'metaphor', 'chapter', 'stanza', 'narrative',
  'soliloquy', 'ink', 'manuscript', 'haiku', 'elegy', 'sonnet',
  'epilogue', 'motif', 'syntax', 'cadence', 'allegory', 'canto',
];

const FloatingWord = ({ word, style }) => (
  <motion.span
    initial={{ opacity: 0 }}
    animate={{ opacity: [0, 0.05, 0] }}
    transition={{ duration: style.duration, delay: style.delay, repeat: Infinity, ease: 'easeInOut' }}
    className="absolute font-serif text-white pointer-events-none select-none whitespace-nowrap"
    style={{
      top: style.top,
      left: style.left,
      fontSize: style.size,
      transform: `rotate(${style.rotate}deg)`,
    }}
  >
    {word}
  </motion.span>
);

const Landing = () => {
  const navigate = useNavigate();
  const [entered, setEntered] = useState(false);
  const [floaters] = useState(() =>
    FLOATING_WORDS.map((w, i) => ({
      word: w,
      style: {
        top: `${5 + Math.random() * 85}%`,
        left: `${2 + Math.random() * 90}%`,
        size: `${0.65 + Math.random() * 1.2}rem`,
        rotate: -12 + Math.random() * 24,
        duration: 5 + Math.random() * 5,
        delay: i * 0.35,
      },
    }))
  );

  const handleEnter = () => {
    setEntered(true);
    setTimeout(() => navigate('/home'), 650);
  };

  useEffect(() => {
    const t = setTimeout(handleEnter, 8000);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {!entered ? (
        <motion.div
          key="landing"
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="relative w-full h-screen bg-[#09090b] flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Subtle top spotlight */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_-10%,rgba(47,129,247,0.14),transparent)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_100%,rgba(255,255,255,0.02),transparent)]" />

          {/* Floating words */}
          <div className="absolute inset-0 overflow-hidden">
            {floaters.map(({ word, style }, i) => (
              <FloatingWord key={i} word={word} style={style} />
            ))}
          </div>

          {/* Faint grid */}
          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />

          {/* Center content */}
          <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-xl">

            {/* Logo icon */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.34, 1.56, 0.64, 1] }}
              className="w-14 h-14 mb-7 rounded-2xl bg-[#2f81f7] border border-white/15 flex items-center justify-center shadow-[0_8px_30px_rgba(47,129,247,0.3)]"
            >
              <Feather className="w-7 h-7 text-white" />
            </motion.div>

            {/* Brand name */}
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.85, ease: [0.25, 0.1, 0.25, 1] }}
              className="font-serif text-5xl md:text-6xl font-bold text-white tracking-tight mb-3 leading-none"
            >
              Kalam<span className="text-[#2f81f7]">Verse</span>
            </motion.h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.58, duration: 0.85, ease: [0.25, 0.1, 0.25, 1] }}
              className="font-serif text-base md:text-lg text-white/45 italic tracking-wide mb-11 leading-relaxed"
            >
              A home for writers, poets, and storytellers.
            </motion.p>

            {/* Progress bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.95, duration: 0.55 }}
              className="relative w-48 h-px bg-white/10 mb-9 overflow-hidden rounded-full"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 1.1, duration: 4.5, ease: 'linear' }}
                className="absolute inset-0 bg-[#2f81f7] origin-left rounded-full"
                style={{ boxShadow: '0 0 8px rgba(47,129,247,0.5)' }}
              />
            </motion.div>

            {/* Enter button */}
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.3, duration: 0.65 }}
              onClick={handleEnter}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-medium text-white bg-white/[7%] border border-white/12 hover:bg-white/[12%] hover:border-white/25 transition-all duration-250 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.28)]"
            >
              <span className="text-[15px] tracking-wide">Enter</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </motion.button>
          </div>

          {/* Corner text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="absolute bottom-7 right-7 font-mono text-[10px] text-white/15 uppercase tracking-widest hidden md:block"
          >
            © 2026 KalamVerse
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          key="exit"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-[#07091a] z-50"
        />
      )}
    </AnimatePresence>
  );
};

export default Landing;