import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import {
  capabilityHighlights,
  serviceCategories,
  servicesData,
  type ServiceCategoryKey,
} from '../data/services';
import { SectionHeading } from '../components/SectionHeading';
import { ServiceCard } from '../components/ServiceCard';
import { SectionDivider } from '../components/SectionDivider';
import { SeoHead } from '../components/SeoHead';

export const ServicesPage: React.FC = () => {
  const [selected, setSelected] = useState<'all' | ServiceCategoryKey>('all');

  const filtered =
    selected === 'all' ? servicesData : servicesData.filter((s) => s.categoryKey === selected);

  return (
    <>
      <SeoHead
        title="Services"
        description="Explore ProjectJr services across Arduino, ESP32, PCB design, Embedded C firmware, robotics, IoT hardware, and custom web applications."
      />

      <section className="relative bg-white pt-32 pb-16 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-drafting-grid opacity-55" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Build"
            title="School, college & custom projects."
            description="Browse what we can help build — from Arduino science models and ESP32 mini-projects to websites and other feasible ideas."
          />

          <div className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3 text-sm text-navy-900 shadow-sm">
            <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-bold text-white uppercase tracking-wide">
              Pricing
            </span>
            <span>
              Projects start as low as <strong className="text-brand-700">₹500*</strong>{' '}
              <span className="text-slate-600">(build/service charge — excluding material &amp; component cost). Final quote depends on complexity and deadline.</span>
            </span>
          </div>

          <div className="mt-9 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setSelected('all')}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold border transition-all ${
                selected === 'all'
                  ? 'border-brand-600 bg-brand-600 text-white shadow-blue-glow'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700'
              }`}
            >
              All Categories (4)
            </button>
            {serviceCategories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelected(cat.key)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold border transition-all ${
                  selected === cat.key
                    ? 'border-brand-600 bg-brand-600 text-white shadow-blue-glow'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((service, idx) => (
              <ServiceCard key={service.slug} service={service} index={idx} />
            ))}
          </div>
        </div>
      </section>

      <SectionDivider topColor="#ffffff" bottomColor="#f0f7ff" variant="curve" />

      <section className="bg-[#f0f7ff] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Full Capability Index"
            title="Detailed scope breakdown."
            description="Every discipline we handle across electronics prototyping, firmware programming, web applications, and custom builds."
          />

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {serviceCategories.map((cat) => (
              <motion.div
                key={cat.key}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                className="rounded-3xl border border-brand-100 bg-white p-7 shadow-soft"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 tech-label text-[10px] font-semibold text-brand-700">
                    {cat.code}
                  </span>
                  <Link
                    to={`/start-project?category=${encodeURIComponent(
                      servicesData.find((s) => s.categoryKey === cat.key)?.enquiryCategory || ''
                    )}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
                  >
                    Enquire <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <h3 className="font-display text-xl font-bold text-navy-900 mb-2">{cat.label}</h3>
                <p className="text-sm text-slate-600 mb-5">{cat.summary}</p>
                <ul className="space-y-2">
                  {capabilityHighlights[cat.key].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
