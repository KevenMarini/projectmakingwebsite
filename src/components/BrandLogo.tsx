import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Clean, memorable ProjectJuniors typographic wordmark with a crisp electric-blue
 * circuit-node emblem inspired by hardware pins and modern maker culture.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 shadow-[0_8px_20px_-6px_rgba(37,99,235,0.55)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
          {/* Stylized circuit trace forming a friendly "PJ" node */}
          <path
            d="M10 22v-6a5 5 0 0 1 5-5h7"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M17 16v3.5a2.5 2.5 0 0 1-2.5 2.5"
            fill="none"
            stroke="#bfdbfe"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="10" cy="22.5" r="2.3" fill="#ffffff" />
          <circle cx="22.5" cy="11" r="2.4" fill="#93c5fd" />
          <circle cx="21" cy="21" r="2" fill="#ffffff" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.15rem] font-extrabold tracking-[-0.03em] text-navy-900">
          Project<span className="text-brand-600">Juniors</span>
        </span>
        {!compact && (
          <span className="font-mono text-[9px] font-medium tracking-[0.14em] text-slate-500 uppercase mt-0.5">
            Ideas. Projects. Built.
          </span>
        )}
      </span>
    </span>
  );
};
