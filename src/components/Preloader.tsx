import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Crisp white first-visit brand loader for ProjectJuniors (sessionStorage gated).
 */
export const Preloader: React.FC = () => {
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !sessionStorage.getItem('pj_booted');
  });

  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('pj_booted', '1');
      setShow(false);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3, ease: 'easeOut' } }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-white"
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-4">
            <motion.div
              initial={{ scale: 0.75, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 shadow-blue-glow"
            >
              <svg viewBox="0 0 32 32" className="h-8 w-8">
                <path
                  d="M10 22v-6a5 5 0 0 1 5-5h7"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <circle cx="10" cy="22.5" r="2.4" fill="#ffffff" />
                <circle cx="22.5" cy="11" r="2.4" fill="#93c5fd" />
              </svg>
            </motion.div>
            <div className="flex flex-col items-center gap-2">
              <span className="font-display text-xl font-extrabold tracking-[-0.03em] text-navy-900">
                Project<span className="text-brand-600">Juniors</span>
              </span>
              <div className="h-1 w-36 overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full rounded-full bg-brand-600"
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
