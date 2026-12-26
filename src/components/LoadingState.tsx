import React from 'react';
import { motion } from 'framer-motion';

interface BrandLoaderProps {
  title?: string;
  subtitle?: string;
  fullscreen?: boolean;
  compact?: boolean;
}

/**
 * Reusable ProjectJr branded loading animation with pulsing circuit emblem
 * and smooth sliding progress bar.
 */
export const BrandLoader: React.FC<BrandLoaderProps> = ({
  title = 'Loading...',
  subtitle = 'Syncing live data with ProjectJr',
  fullscreen = false,
  compact = false,
}) => {
  const inner = (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? 'gap-3 py-6' : 'gap-4 py-12'}`}>
      <div className="relative flex items-center justify-center">
        <motion.span
          className={`absolute rounded-2xl bg-brand-400/25 ${compact ? 'h-12 w-12' : 'h-16 w-16'}`}
          animate={{ scale: [1, 1.35, 1], opacity: [0.55, 0, 0.55] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        />
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          className={`relative flex items-center justify-center rounded-2xl bg-brand-600 shadow-blue-glow ${
            compact ? 'h-11 w-11' : 'h-14 w-14'
          }`}
        >
          <svg viewBox="0 0 32 32" className={compact ? 'h-6 w-6' : 'h-8 w-8'}>
            <motion.path
              d="M10 22v-6a5 5 0 0 1 5-5h7"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="24"
              initial={{ strokeDashoffset: 24 }}
              animate={{ strokeDashoffset: [24, 0, -24] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <circle cx="10" cy="22.5" r="2.4" fill="#ffffff" />
            <motion.circle
              cx="22.5"
              cy="11"
              r="2.4"
              fill="#93c5fd"
              animate={{ scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        </motion.div>
      </div>

      <div className="space-y-1.5">
        <p className={`font-display font-extrabold text-navy-900 ${compact ? 'text-sm' : 'text-lg'}`}>
          {title}
        </p>
        {subtitle && (
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      <div className={`overflow-hidden rounded-full bg-brand-100 ${compact ? 'h-1 w-28' : 'h-1.5 w-44'}`}>
        <motion.div
          className="h-full w-1/2 rounded-full bg-gradient-to-r from-brand-500 via-brand-600 to-sky-400"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 1.25, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-white/85 backdrop-blur-sm px-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white px-8 py-6 shadow-soft-lg"
        >
          {inner}
        </motion.div>
      </div>
    );
  }

  return inner;
};

/**
 * Clean animated skeleton cards shown while project queues load.
 */
export const ProjectQueueSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="space-y-2.5" aria-busy="true" aria-label="Loading projects">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 animate-pulse"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-28 rounded bg-slate-200" />
          <div className="h-4 w-16 rounded-full bg-brand-100" />
        </div>
        <div className="h-4 w-3/4 rounded bg-slate-200" />
        <div className="h-3 w-1/2 rounded bg-slate-100" />
      </div>
    ))}
  </div>
);
