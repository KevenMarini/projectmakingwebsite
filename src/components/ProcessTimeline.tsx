import React from 'react';
import { motion } from 'framer-motion';
import { processSteps } from '../data/process';

interface ProcessTimelineProps {
  expanded?: boolean;
}

export const ProcessTimeline: React.FC<ProcessTimelineProps> = ({ expanded = false }) => {
  return (
    <div className="relative">
      {/* Vertical connecting rail */}
      <div
        className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px -translate-x-1/2 bg-gradient-to-b from-cyanx-400/10 via-cyanx-400/40 to-electric-500/15"
        aria-hidden="true"
      />
      {/* Mobile left connecting rail */}
      <div
        className="md:hidden absolute left-[19px] top-4 bottom-4 w-px bg-gradient-to-b from-cyanx-400/15 via-cyanx-400/40 to-electric-500/15"
        aria-hidden="true"
      />

      <div className="space-y-8 md:space-y-12">
        {processSteps.map((step, idx) => {
          const isLeft = idx % 2 === 0;
          return (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-start"
            >
              {/* Center node marker (desktop) */}
              <div
                className="hidden md:flex absolute left-1/2 top-6 -translate-x-1/2 h-10 w-10 items-center justify-center rounded-full border border-cyanx-400/50 bg-obsidian text-xs font-mono font-semibold text-cyanx-300 shadow-[0_0_20px_rgba(34,211,238,0.22)] z-10"
                aria-hidden="true"
              >
                {step.number}
              </div>

              {/* Mobile marker */}
              <div
                className="md:hidden absolute left-0 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-cyanx-400/50 bg-obsidian text-xs font-mono font-semibold text-cyanx-300 z-10"
                aria-hidden="true"
              >
                {step.number}
              </div>

              {/* Card placement */}
              <div
                className={`pl-14 md:pl-0 ${
                  isLeft ? 'md:col-start-1 md:pr-8 md:text-right' : 'md:col-start-2 md:pl-8 md:text-left'
                }`}
              >
                <div className="group rounded-2xl border border-white/10 bg-charcoal-900/75 backdrop-blur-md p-6 hover:border-cyanx-400/35 transition-colors">
                  <div
                    className={`flex items-center gap-2.5 mb-2 ${
                      isLeft ? 'md:justify-end' : 'md:justify-start'
                    }`}
                  >
                    <span className="tech-label text-[10px] text-cyanx-400">
                      STEP {step.number}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-slate-600" />
                    <span className="tech-label text-[10px] text-slate-400">
                      {step.shortLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-white mb-2.5">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>

                  {expanded && (
                    <div
                      className={`mt-4 pt-4 border-t border-white/10 flex flex-col gap-1.5 text-xs ${
                        isLeft ? 'md:items-end' : 'md:items-start'
                      }`}
                    >
                      <span className="text-slate-300">
                        <strong className="text-cyanx-300 font-mono font-medium">Output:</strong>{' '}
                        {step.deliverable}
                      </span>
                      <span className="text-slate-500">{step.typicalOutput}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
