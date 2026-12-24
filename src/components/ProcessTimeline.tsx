import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { processSteps } from '../data/process';

interface ProcessTimelineProps {
  expanded?: boolean;
}

export const ProcessTimeline: React.FC<ProcessTimelineProps> = ({ expanded = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  return (
    <div ref={containerRef} className="relative">
      {/* Static muted track */}
      <div
        className="hidden md:block absolute left-1/2 top-4 bottom-4 w-0.5 -translate-x-1/2 bg-brand-100 rounded-full"
        aria-hidden="true"
      />
      {/* Scroll-animated blue fill line (desktop) */}
      <motion.div
        style={{ scaleY, transformOrigin: 'top' }}
        className="hidden md:block absolute left-1/2 top-4 bottom-4 w-0.5 -translate-x-1/2 bg-brand-600 rounded-full"
        aria-hidden="true"
      />

      {/* Mobile line */}
      <div
        className="md:hidden absolute left-[19px] top-4 bottom-4 w-0.5 bg-brand-100 rounded-full"
        aria-hidden="true"
      />
      <motion.div
        style={{ scaleY, transformOrigin: 'top' }}
        className="md:hidden absolute left-[19px] top-4 bottom-4 w-0.5 bg-brand-600 rounded-full"
        aria-hidden="true"
      />

      <div className="space-y-8 md:space-y-12">
        {processSteps.map((step, idx) => {
          const isLeft = idx % 2 === 0;
          return (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, x: isLeft ? -28 : 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 200, damping: 24, delay: 0.04 }}
              className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-start"
            >
              {/* Center node marker (desktop) */}
              <div
                className="hidden md:flex absolute left-1/2 top-6 -translate-x-1/2 h-11 w-11 items-center justify-center rounded-full border-2 border-brand-600 bg-white text-xs font-mono font-bold text-brand-700 shadow-blue-glow z-10"
                aria-hidden="true"
              >
                {step.number}
              </div>

              {/* Mobile marker */}
              <div
                className="md:hidden absolute left-0 top-5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-brand-600 bg-white text-xs font-mono font-bold text-brand-700 shadow-sm z-10"
                aria-hidden="true"
              >
                {step.number}
              </div>

              <div
                className={`pl-14 md:pl-0 ${
                  isLeft ? 'md:col-start-1 md:pr-9 md:text-right' : 'md:col-start-2 md:pl-9 md:text-left'
                }`}
              >
                <motion.div
                  whileHover={{ y: -4, transition: { type: 'spring', stiffness: 320, damping: 20 } }}
                  className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-soft hover:shadow-soft-lg hover:border-brand-200 transition-all"
                >
                  <div
                    className={`flex items-center gap-2 mb-2 ${
                      isLeft ? 'md:justify-end' : 'md:justify-start'
                    }`}
                  >
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 tech-label text-[10px] font-semibold text-brand-700">
                      STEP {step.number}
                    </span>
                    <span className="tech-label text-[10px] text-slate-500">{step.shortLabel}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-navy-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>

                  {expanded && (
                    <div
                      className={`mt-4 pt-4 border-t border-slate-100 flex flex-col gap-1 text-xs ${
                        isLeft ? 'md:items-end' : 'md:items-start'
                      }`}
                    >
                      <span className="text-slate-700 font-medium">
                        <strong className="text-brand-700 font-mono">Output:</strong>{' '}
                        {step.deliverable}
                      </span>
                      <span className="text-slate-500">{step.typicalOutput}</span>
                    </div>
                  )}
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
