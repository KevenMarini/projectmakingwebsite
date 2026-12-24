import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { processFaqs } from '../data/process';
import { SectionHeading } from '../components/SectionHeading';
import { ProcessTimeline } from '../components/ProcessTimeline';
import { SeoHead } from '../components/SeoHead';

export const ProcessPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title="Our Process — How We Build"
        description="See how NEXLAB takes hardware prototypes, embedded systems, and web applications from initial idea through discussion, proposal, development, testing, and delivery."
      />

      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-animated opacity-50" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="mb-16">
            <SectionHeading
              eyebrow="Our Process"
              title="Structured engineering from idea to delivery."
              description="Every project—whether an ESP32 sensor rig or a full-stack web dashboard—follows a transparent six-stage workflow so you always know what comes next."
              align="center"
            />
          </div>

          <ProcessTimeline expanded />

          <div className="mt-16 text-center">
            <Link
              to="/start-project"
              className="btn-cyber inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(6,182,212,0.28)]"
            >
              Start Step 01 — Share Your Idea
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 sm:py-24 border-t border-white/10 bg-charcoal-950/55">
        <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Common Questions"
            title="Working with NEXLAB."
            align="center"
          />

          <div className="mt-10 space-y-3">
            {processFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-white/10 bg-charcoal-900/70 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-medium text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-cyanx-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-sm text-slate-400 leading-relaxed border-t border-white/5 pt-3">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
