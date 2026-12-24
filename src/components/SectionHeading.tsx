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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
      className={align === 'center' ? 'text-center max-w-3xl mx-auto' : 'max-w-3xl'}
    >
      <div
        className={`inline-flex items-center gap-2 rounded-full bg-brand-50 border border-brand-200/80 px-3.5 py-1 tech-label text-[11px] font-semibold text-brand-700 mb-4 ${
          align === 'center' ? 'justify-center' : ''
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
        <span>{eyebrow}</span>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-navy-900 tracking-[-0.03em] leading-[1.1]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-slate-600 text-base sm:text-lg leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
};
