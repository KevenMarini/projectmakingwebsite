import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { processFaqs } from '../data/process';
import { SectionHeading } from '../components/SectionHeading';
import { ProcessTimeline } from '../components/ProcessTimeline';
import { SectionDivider } from '../components/SectionDivider';
import { SeoHead } from '../components/SeoHead';

export const ProcessPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title="Our Process"
        description="See how ProjectJuniors turns ideas into working prototypes and websites through six clear engineering stages."
      />

      <section className="relative bg-white pt-32 pb-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-drafting-grid opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="mb-16">
            <SectionHeading
              eyebrow="Our Process"
              title="Structured engineering from idea to delivery."
              description="Whether it is an Arduino prototype, ESP32 sensor network, or custom website, every project follows six friendly, transparent steps."
              align="center"
            />
          </div>

          <ProcessTimeline expanded />

          <div className="mt-16 text-center">
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-4 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 transition-colors"
            >
              Start Step 01 — Share Your Idea
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <SectionDivider topColor="#ffffff" bottomColor="#f0f7ff" variant="wave" />

      <section className="bg-[#f0f7ff] py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Common Questions"
            title="Working with ProjectJuniors."
            align="center"
          />

          <div className="mt-10 space-y-3">
            {processFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-soft"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-bold text-navy-900">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-brand-600 transition-transform duration-200 ${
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
                        <p className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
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
