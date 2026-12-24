import React from 'react';
import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={align === 'center' ? 'text-center max-w-3xl mx-auto' : 'max-w-3xl'}
    >
      <div
        className={`inline-flex items-center gap-2.5 tech-label text-cyanx-400 mb-3 ${
          align === 'center' ? 'justify-center' : ''
        }`}
      >
        <span className="h-[1px] w-6 bg-cyanx-400/70" />
        <span>{eyebrow}</span>
        {align === 'center' && <span className="h-[1px] w-6 bg-cyanx-400/70" />}
      </div>
      <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-white tracking-tight leading-[1.12]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-slate-400 text-base sm:text-lg leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
};
