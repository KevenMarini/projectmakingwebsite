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
import { SeoHead } from '../components/SeoHead';

export const ServicesPage: React.FC = () => {
  const [selected, setSelected] = useState<'all' | ServiceCategoryKey>('all');

  const filtered =
    selected === 'all' ? servicesData : servicesData.filter((s) => s.categoryKey === selected);

  return (
    <>
      <SeoHead
        title="Services — Hardware, Embedded & Digital Development"
        description="Explore NEXLAB engineering services across Arduino, ESP32, PCB design, Embedded C firmware, robotics, IoT hardware, and custom web applications."
      />

      <section className="relative pt-32 pb-16 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-animated opacity-55" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Build"
            title="Engineering services across hardware & software."
            description="Select a category below to explore capabilities, example applications, and typical deliverables — or submit a custom brief if your project spans multiple disciplines."
          />

          {/* Category Filter Tabs */}
          <div className="mt-10 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setSelected('all')}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium border transition-colors ${
                selected === 'all'
                  ? 'border-cyanx-400/50 bg-cyanx-500/15 text-cyanx-200'
                  : 'border-white/10 bg-charcoal-900/70 text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              All Categories (4)
            </button>
            {serviceCategories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelected(cat.key)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium border transition-colors ${
                  selected === cat.key
                    ? 'border-cyanx-400/50 bg-cyanx-500/15 text-cyanx-200'
                    : 'border-white/10 bg-charcoal-900/70 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Interactive Service Cards */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((service, idx) => (
              <ServiceCard key={service.slug} service={service} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Complete Capability Index Matrix */}
      <section className="py-16 sm:py-24 border-t border-white/10 bg-charcoal-950/55">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Full Capability Index"
            title="Detailed scope breakdown."
            description="Every discipline we take on across electronics prototyping, firmware programming, web applications, and custom builds."
          />

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {serviceCategories.map((cat) => (
              <motion.div
                key={cat.key}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                className="rounded-2xl border border-white/10 bg-charcoal-900/70 p-6 sm:p-7"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="tech-label text-[10px] text-cyanx-400">{cat.code}</span>
                  <Link
                    to={`/start-project?category=${encodeURIComponent(
                      servicesData.find((s) => s.categoryKey === cat.key)?.enquiryCategory || ''
                    )}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-cyanx-300"
                  >
                    Enquire <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <h3 className="font-display text-xl font-semibold text-white mb-2">{cat.label}</h3>
                <p className="text-sm text-slate-400 mb-5">{cat.summary}</p>
                <ul className="space-y-2">
                  {capabilityHighlights[cat.key].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-cyanx-400 mt-0.5" />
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
