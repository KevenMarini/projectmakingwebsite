import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CircuitBoard,
  Cpu,
  FlaskConical,
  Globe,
  Terminal,
} from 'lucide-react';
import { siteConfig } from '../config/site';
import { servicesData } from '../data/services';
import { projectsData } from '../data/projects';
import { HeroChip3D } from '../components/HeroChip3D';
import { SectionHeading } from '../components/SectionHeading';
import { ServiceCard } from '../components/ServiceCard';
import { ProjectCard } from '../components/ProjectCard';
import { ProcessTimeline } from '../components/ProcessTimeline';
import { SeoHead } from '../components/SeoHead';

/**
 * Animated counter strictly for real structural / live backend counts (never fabricated metrics).
 */
const AnimatedCount: React.FC<{ value: number }> = ({ value }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const duration = 700;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setDisplay(Math.round(p * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span>{display}</span>;
};

export const HomePage: React.FC = () => {
  const [liveStats, setLiveStats] = useState<{
    enquiriesLogged: number | null;
    serviceCategories: number;
    workflowStages: number;
  }>({
    enquiriesLogged: null,
    serviceCategories: 4,
    workflowStages: 6,
  });

  useEffect(() => {
    fetch('/api/public/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.enquiriesLogged === 'number') {
          setLiveStats({
            enquiriesLogged: data.enquiriesLogged,
            serviceCategories: Number(data.serviceCategories || 4),
            workflowStages: Number(data.workflowStages || 6),
          });
        }
      })
      .catch(() => {
        // Silently keep structural counts if API is offline
      });
  }, []);

  return (
    <>
      <SeoHead
        title="Ideas Into Engineered Reality"
        description="NEXLAB is an independent hardware engineering and digital development studio turning ideas into working electronic prototypes, embedded systems, and web applications."
      />

      {/* ===================================================================== */}
      {/* HERO SECTION                                                          */}
      {/* ===================================================================== */}
      <section className="relative min-h-[96vh] flex items-center pt-28 pb-16 overflow-hidden">
        {/* Moving background technical grid */}
        <div className="pointer-events-none absolute inset-0 bg-grid-animated opacity-80" aria-hidden="true" />

        {/* Subtle hero PCB circuit trace backdrop */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
          viewBox="0 0 1440 860"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path d="M0 190 H240 L310 260 H480" fill="none" stroke="rgba(34,211,238,0.22)" strokeWidth="1.2" />
          <path d="M0 190 H240 L310 260 H480" fill="none" stroke="#22d3ee" strokeWidth="1.8" className="circuit-trace-pulse-slow" />
          <path d="M0 640 H190 L260 570 H420" fill="none" stroke="rgba(59,130,246,0.2)" strokeWidth="1.2" />
          <path d="M1440 160 H1160 L1080 240 H940" fill="none" stroke="rgba(59,130,246,0.22)" strokeWidth="1.2" />
          <path d="M1440 160 H1160 L1080 240 H940" fill="none" stroke="#3b82f6" strokeWidth="1.8" className="circuit-trace-pulse" />
          <path d="M1440 690 H1180 L1100 610 H960" fill="none" stroke="rgba(34,211,238,0.2)" strokeWidth="1.2" />
          <circle cx="480" cy="260" r="3" fill="#22d3ee" />
          <circle cx="940" cy="240" r="3" fill="#3b82f6" />
          <circle cx="420" cy="570" r="3" fill="#3b82f6" />
          <circle cx="960" cy="610" r="3" fill="#22d3ee" />
        </svg>

        {/* Bottom vignette transition */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 xl:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2.5 rounded-full border border-cyanx-400/25 bg-cyanx-500/[0.07] px-3.5 py-1.5 mb-7"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyanx-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyanx-400" />
                </span>
                <span className="tech-label text-[10px] sm:text-[11px] text-cyanx-300">
                  {siteConfig.statusText}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-4xl sm:text-5xl xl:text-[4rem] font-bold tracking-tight text-white leading-[1.04]"
              >
                IDEAS INTO{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyanx-300 via-cyanx-400 to-electric-400">
                  ENGINEERED
                </span>{' '}
                REALITY.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14 }}
                className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl"
              >
                From electronic prototypes and embedded systems to custom websites and digital
                solutions, we help turn concepts into working products.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.22 }}
                className="mt-8 flex flex-col sm:flex-row gap-3.5"
              >
                <Link
                  to="/start-project"
                  className="btn-cyber inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(6,182,212,0.28)] transition hover:shadow-[0_0_38px_rgba(34,211,238,0.42)]"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-charcoal-900/70 px-6 py-3.5 text-sm font-semibold text-slate-100 backdrop-blur-md transition hover:border-cyanx-400/45 hover:text-cyanx-200"
                >
                  Explore Our Work
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>

              {/* Honest Engineering Disciplines Strip (No Fake Stats!) */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.34 }}
                className="mt-10 pt-7 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-cyanx-300 font-display text-2xl font-semibold">
                    <AnimatedCount value={liveStats.serviceCategories} />
                  </div>
                  <p className="tech-label text-[10px] text-slate-400 mt-1">Core Disciplines</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-cyanx-300 font-display text-2xl font-semibold">
                    <AnimatedCount value={liveStats.workflowStages} />
                  </div>
                  <p className="tech-label text-[10px] text-slate-400 mt-1">Workflow Stages</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-white font-display text-xl font-semibold pt-0.5">
                    HW + SW
                  </div>
                  <p className="tech-label text-[10px] text-slate-400 mt-1">Unified Build</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-white font-display text-2xl font-semibold">
                    {liveStats.enquiriesLogged !== null ? (
                      <AnimatedCount value={liveStats.enquiriesLogged} />
                    ) : (
                      'LIVE'
                    )}
                  </div>
                  <p className="tech-label text-[10px] text-slate-400 mt-1">
                    {liveStats.enquiriesLogged !== null ? 'Enquiries Logged' : 'Enquiry System'}
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Right Interactive 3D Hardware Core */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 xl:col-span-6"
            >
              <HeroChip3D />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* DUAL FOCUS BAR — Hardware + Digital                                   */}
      {/* ===================================================================== */}
      <section className="relative border-y border-white/10 bg-charcoal-950/75">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { icon: CircuitBoard, label: 'Electronic Circuits & PCB', sub: 'Schematic to prototype' },
              { icon: Cpu, label: 'ESP32 / Arduino / IoT', sub: 'Connected hardware builds' },
              { icon: Terminal, label: 'Embedded C Firmware', sub: 'Reliable low-level control' },
              { icon: Globe, label: 'Web Apps & Dashboards', sub: 'Responsive modern software' },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyanx-400/20 bg-cyanx-500/10 text-cyanx-300">
                  <item.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white leading-tight">{item.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SERVICES PREVIEW — What We Build                                      */}
      {/* ===================================================================== */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <SectionHeading
              eyebrow="What We Build"
              title="Hardware precision meets modern software."
              description="Four focused engineering disciplines supporting students, makers, researchers, startups, and small businesses from prototype to working solution."
            />
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-medium text-cyanx-300 hover:text-cyanx-200 shrink-0"
            >
              View All Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {servicesData.map((service, idx) => (
              <ServiceCard key={service.slug} service={service} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* FEATURED SAMPLE CONCEPTS / PORTFOLIO                                  */}
      {/* ===================================================================== */}
      <section className="relative py-20 sm:py-28 border-t border-white/10 bg-charcoal-950/45">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <SectionHeading
              eyebrow="Concept Showcase"
              title="Sample engineering blueprints."
              description="Transparent architecture previews showing how NEXLAB documents schematics, firmware, BOMs, and web interfaces. Real client builds will replace these slots as completed."
            />
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-cyanx-300 hover:text-cyanx-200 shrink-0"
            >
              Explore All Blueprints
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Transparent Notice */}
          <div className="mb-10 inline-flex items-center gap-2.5 rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-4 py-2.5 text-xs text-amber-200/90">
            <FlaskConical className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              All portfolio cards below are clearly labelled <strong>SAMPLE CONCEPT</strong> placeholders — no fabricated client builds or achievements are shown.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projectsData.slice(0, 3).map((project, idx) => (
              <ProjectCard key={project.slug} project={project} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PROCESS TIMELINE — How It Works                                       */}
      {/* ===================================================================== */}
      <section className="relative py-20 sm:py-28 border-t border-white/10">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-16">
            <SectionHeading
              eyebrow="How It Works"
              title="From initial idea to delivered prototype."
              description="A structured six-stage workflow keeping technical scope, timeline, cost, and testing clear at every milestone."
              align="center"
            />
          </div>

          <ProcessTimeline />

          <div className="mt-12 text-center">
            <Link
              to="/process"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal-900/70 px-5 py-3 text-sm font-medium text-slate-200 hover:border-cyanx-400/40 hover:text-cyanx-200 transition-colors"
            >
              Read Full Process & FAQ
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* ABOUT PREVIEW                                                         */}
      {/* ===================================================================== */}
      <section className="relative py-20 sm:py-28 border-t border-white/10 bg-charcoal-950/55">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Independent Studio"
                title="ENGINEERING IDEAS. BUILDING POSSIBILITIES."
                description="NEXLAB is an independent engineering and technology development initiative built around hands-on prototyping, practical electronics, embedded programming, and clean software development."
              />
              <p className="mt-4 text-slate-400 leading-relaxed max-w-2xl">
                We focus on honest engineering—understanding the real requirement, designing something
                maintainable, testing thoroughly on the bench or browser, and handing over clear
                documentation. No agency bloat, no inflated claims.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-white hover:border-cyanx-400/45 hover:text-cyanx-200 transition-colors"
                >
                  About the Studio
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-300 hover:text-cyanx-300 transition-colors"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-charcoal-900/75 p-6 sm:p-7 space-y-4">
                <p className="tech-label text-[10px] text-cyanx-400">Studio Principles</p>
                {[
                  ['01', 'Practical Engineering', 'Designs focused on reliability, ease of assembly, and real-world debugging.'],
                  ['02', 'Hardware + Software Synergy', 'Seamless integration from sensor pins and firmware to clean web dashboards.'],
                  ['03', 'Transparent Scoping', 'Clear proposals, honest feasibility notes, and direct communication throughout.'],
                ].map(([num, heading, body]) => (
                  <div key={num} className="flex items-start gap-4 border-t border-white/5 pt-4 first:border-t-0 first:pt-0">
                    <span className="font-mono text-xs text-cyanx-400 mt-0.5">{num}</span>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{heading}</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* FINAL CTA BANNER                                                      */}
      {/* ===================================================================== */}
      <section className="relative py-20 sm:py-24 border-t border-white/10">
        <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-cyanx-400/25 bg-gradient-to-br from-charcoal-900 via-[#0a1424] to-charcoal-950 p-8 sm:p-12 text-center shadow-[0_0_60px_rgba(6,182,212,0.08)]">
            <div className="pointer-events-none absolute inset-0 bg-tech-grid-fine opacity-70" aria-hidden="true" />
            <div className="relative z-10">
              <span className="tech-label text-cyanx-300 mb-3 block">Ready to Build?</span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                Have a hardware prototype or digital idea in mind?
              </h2>
              <p className="mt-4 text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
                Share your requirements through our structured 5-step project brief. Attach sketches,
                schematics, or references and receive a unique enquiry reference ID immediately.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <Link
                  to="/start-project"
                  className="btn-cyber inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(6,182,212,0.3)]"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white hover:border-cyanx-400/40"
                >
                  Talk With Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
