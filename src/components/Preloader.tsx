import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Brief first-visit technical initialization animation (sessionStorage gated).
 */
export const Preloader: React.FC = () => {
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !sessionStorage.getItem('nexlab_booted');
  });

  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('nexlab_booted', '1');
      setShow(false);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-obsidian"
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center gap-5">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="flex h-14 w-14 items-center justify-center rounded-xl border border-cyanx-400/40 bg-charcoal-900 shadow-[0_0_32px_rgba(34,211,238,0.18)]"
            >
              <svg viewBox="0 0 32 32" className="h-8 w-8">
                <path
                  d="M8 24V8l16 16V8"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                  strokeLinecap="square"
                />
                <circle cx="8" cy="8" r="2" fill="#3b82f6" />
                <circle cx="24" cy="24" r="2" fill="#22d3ee" />
              </svg>
            </motion.div>

            <div className="flex flex-col items-center gap-2">
              <span className="font-display text-lg font-semibold tracking-[0.28em] text-white">
                NEXLAB
              </span>
              <div className="h-[2px] w-40 overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full bg-gradient-to-r from-electric-500 to-cyanx-400"
                />
              </div>
              <span className="tech-label text-[10px] text-slate-500">
                INITIALIZING STUDIO ENVIRONMENT
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
