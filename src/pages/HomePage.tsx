import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Globe,
  Sparkles,
  Wifi,
  Wrench,
} from 'lucide-react';
import { siteConfig } from '../config/site';
import { projectsData } from '../data/projects';
import {
  CapacitorArt,
  CustomWorkshopArt,
  LedArt,
  MicrochipArt,
  ResistorArt,
} from '../components/ElectronicsArt';
import { FloatingItem } from '../components/FloatingItem';
import { SectionDivider } from '../components/SectionDivider';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectCarousel } from '../components/ProjectCarousel';
import { ProcessTimeline } from '../components/ProcessTimeline';
import { SeoHead } from '../components/SeoHead';

export const HomePage: React.FC = () => {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [espHovered, setEspHovered] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const handleMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMouse({ x, y });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <>
      <SeoHead
        title="Ideas. Projects. Built."
        description="Got a school, college, or custom project idea? If it's feasible, ProjectJr builds it — Arduino circuits, ESP32, sensors, robotics, and custom websites."
      />

      {/* ===================================================================== */}
      {/* 1. ASYMMETRIC EDITORIAL HERO — WHITE + FLOATING REAL ELECTRONICS      */}
      {/* ===================================================================== */}
      <section className="pj-hero-bg relative bg-white pt-28 sm:pt-32 lg:pt-36 pb-16 sm:pb-24 overflow-hidden">
        {/* Subtle drafting grid & soft blue wash */}
        <div className="pointer-events-none absolute inset-0 bg-drafting-grid opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 right-[-10%] h-[520px] w-[520px] rounded-full bg-brand-100/60 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-[-6%] h-[300px] w-[300px] rounded-full bg-sky-100/60 blur-3xl"
          aria-hidden="true"
        />

        {/* Subtle animated SVG circuit trace lines */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
          viewBox="0 0 1440 760"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path d="M0 180 H180 L230 230 H340" fill="none" stroke="#dbeafe" strokeWidth="2" />
          <path d="M0 180 H180 L230 230 H340" fill="none" stroke="#2563eb" strokeWidth="2" className="trace-flow-slow" />
          <path d="M1440 150 H1220 L1160 210 H1020" fill="none" stroke="#dbeafe" strokeWidth="2" />
          <path d="M1440 150 H1220 L1160 210 H1020" fill="none" stroke="#0ea5e9" strokeWidth="2" className="trace-flow" />
          <circle cx="340" cy="230" r="4" fill="#93c5fd" />
          <circle cx="1020" cy="210" r="4" fill="#60a5fa" />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center">
            {/* LEFT EDITORIAL COLUMN */}
            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="flex flex-wrap items-center gap-2.5 mb-6"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 border border-brand-200 px-3.5 py-1.5 shadow-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-xs font-semibold text-brand-700">
                    {siteConfig.statusText}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-3.5 py-1.5 text-xs font-bold text-amber-900 shadow-sm">
                  Starting from ₹500<span className="font-normal text-amber-700">* (excl. materials)</span>
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 180, damping: 20, delay: 0.05 }}
                className="font-display text-5xl sm:text-6xl xl:text-[4.4rem] font-extrabold tracking-[-0.035em] text-navy-900 leading-[1.02]"
              >
                IDEAS.{' '}
                <span className="text-brand-600">PROJECTS.</span>{' '}
                <br className="hidden sm:inline" />
                BUILT.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14 }}
                className="mt-5 font-display text-xl sm:text-2xl font-bold text-navy-800"
              >
                Got an idea? Let&apos;s bring it to life.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-3.5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl"
              >
                We&apos;re a bunch of jobless engineering students turning free time into working
                projects — for school, college, exhibitions, and personal ideas, from Arduino and
                ESP32 setups to websites and other custom builds if it&apos;s feasible.
              </motion.p>

              {/* Bouncy Spring CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28 }}
                className="mt-8 flex flex-col sm:flex-row gap-3.5"
              >
                <motion.div
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.94, y: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                >
                  <Link
                    to="/start-project"
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-4 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 transition-colors"
                  >
                    Start Your Project
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.94, y: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                >
                  <Link
                    to="/projects"
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border-2 border-slate-200 bg-white px-7 py-3.5 text-sm font-bold text-navy-900 hover:border-brand-400 hover:text-brand-700 transition-colors"
                  >
                    Explore Our Work
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </motion.div>
              </motion.div>

              {/* Quick discipline tags */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-9 pt-7 border-t border-slate-200/80 flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-semibold text-slate-600"
              >
                {[
                  'Arduino & ESP32',
                  'PCB & Circuits',
                  'Embedded C / IoT',
                  'Web Apps & Dashboards',
                ].map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-600" />
                    {tag}
                  </span>
                ))}
              </motion.div>
            </div>

            {/* RIGHT FLOATING ELECTRONICS COMPOSITION */}
            <div className="lg:col-span-6 relative min-h-[360px] sm:min-h-[450px] lg:min-h-[510px] flex items-center justify-center">
              {/* Soft sky backdrop circle */}
              <div
                className="pj-hero-halo absolute h-[300px] w-[300px] sm:h-[420px] sm:w-[420px] rounded-full bg-gradient-to-br from-skywash-100 via-brand-50 to-white border border-brand-100/90"
                aria-hidden="true"
              />

              {/* Primary Floating Object — ARDUINO UNO R3 Photo */}
              <FloatingItem
                tooltip="Arduino-based development"
                yRange={12}
                rotateRange={2.5}
                duration={5.8}
                mouseOffset={{ x: mouse.x * -18, y: mouse.y * -14 }}
                className="relative z-20 w-[275px] sm:w-[370px] lg:w-[405px]"
              >
                <div className="pj-hw-stage rounded-3xl bg-white p-2 shadow-float border border-slate-200/70">
                  <img
                    src="/images/arduino-uno.jpg"
                    alt="Arduino Uno R3 microcontroller development board"
                    className="pj-hw-img w-full h-auto rounded-2xl object-contain mix-blend-multiply"
                  />
                </div>
              </FloatingItem>

              {/* Secondary Floating Object — ESP32 Photo */}
              <FloatingItem
                tooltip="Connected hardware and IoT"
                yRange={9}
                rotateRange={3}
                duration={4.9}
                delay={0.6}
                mouseOffset={{ x: mouse.x * 20, y: mouse.y * 14 }}
                onHoverChange={setEspHovered}
                className="hidden sm:block absolute -top-2 right-0 lg:-right-2 z-30 w-[160px] lg:w-[190px]"
              >
                <div className="pj-hw-stage relative rounded-2xl bg-white p-1.5 shadow-float border border-slate-200/80">
                  <img
                    src="/images/esp32-board.jpg"
                    alt="ESP32 Wi-Fi and Bluetooth development board"
                    className="pj-hw-img w-full h-auto rounded-xl object-contain mix-blend-multiply"
                  />
                  {/* Wi-Fi pulse badge on hover */}
                  <div
                    className={`absolute -top-2.5 -right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white shadow-blue-glow transition-transform duration-300 ${
                      espHovered ? 'scale-110' : 'scale-95'
                    }`}
                  >
                    <Wifi className={`h-4 w-4 ${espHovered ? 'animate-pulse' : ''}`} />
                  </div>
                </div>
              </FloatingItem>

              {/* Tertiary Floating Object — Breadboard & Jumper Wires Photo */}
              <FloatingItem
                tooltip="Breadboard prototyping"
                yRange={10}
                rotateRange={2}
                duration={6.2}
                delay={1}
                mouseOffset={{ x: mouse.x * 14, y: mouse.y * -12 }}
                className="hidden sm:block absolute -bottom-3 left-0 lg:left-2 z-30 w-[165px] lg:w-[195px]"
              >
                <div className="pj-hw-stage rounded-2xl bg-white p-1.5 shadow-float border border-slate-200/80">
                  <img
                    src="/images/breadboard.jpg"
                    alt="White solderless breadboard with jumper wires and LEDs"
                    className="pj-hw-img w-full h-auto rounded-xl object-contain mix-blend-multiply"
                  />
                </div>
              </FloatingItem>

              {/* Decorative Small Electronic Components (desktop/tablet) */}
              <FloatingItem
                tooltip="LED indicators"
                yRange={8}
                rotateRange={5}
                duration={4.2}
                mouseOffset={{ x: mouse.x * -10, y: mouse.y * 16 }}
                className="hidden md:block absolute top-8 left-4 z-10 w-12"
              >
                <LedArt color="blue" className="w-full h-auto drop-shadow-md" />
              </FloatingItem>

              <FloatingItem
                tooltip="Precision resistors"
                yRange={7}
                rotateRange={4}
                duration={5.1}
                delay={0.4}
                mouseOffset={{ x: mouse.x * 12, y: mouse.y * -8 }}
                className="hidden md:block absolute bottom-10 right-2 z-10 w-24"
              >
                <ResistorArt className="w-full h-auto drop-shadow-md" />
              </FloatingItem>

              <FloatingItem
                tooltip="Filter capacitors"
                yRange={6}
                rotateRange={3}
                duration={4.7}
                delay={0.8}
                mouseOffset={{ x: mouse.x * -8, y: mouse.y * -10 }}
                className="hidden lg:block absolute top-1/2 -left-4 z-10 w-12"
              >
                <CapacitorArt className="w-full h-auto drop-shadow-md" />
              </FloatingItem>

              {/* Subtle mobile helper badges below hero image */}
              <div className="sm:hidden absolute -bottom-2 inset-x-0 flex justify-center gap-2">
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-semibold text-navy-900 shadow-sm">
                  Arduino Uno
                </span>
                <span className="rounded-full bg-brand-50 border border-brand-200 px-3 py-1 text-[11px] font-semibold text-brand-700 shadow-sm">
                  ESP32 / IoT
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curved divider: White -> Soft Blue */}
      <SectionDivider topColor="#ffffff" bottomColor="#f0f7ff" variant="curve" />

      {/* ===================================================================== */}
      {/* 2. SERVICES — 4 VISUALLY DISTINCT COMPOSITIONS (NOT IDENTICAL BOXES!) */}
      {/* ===================================================================== */}
      <section className="relative bg-[#f0f7ff] py-20 sm:py-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-dot-matrix opacity-40" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <SectionHeading
              eyebrow="What We Build"
              title="Projects built cleanly and honestly."
              description="School science demos, college mini-projects, Arduino/ESP32 setups, and basic websites — if your idea is doable within time and parts, we'll build it."
            />
            <Link
              to="/services"
              className="link-underline inline-flex items-center gap-2 text-sm font-bold text-brand-700 shrink-0"
            >
              See all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Asymmetric Bento Grid — Every Category Has Its Own Unique Composition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* A. HARDWARE & ELECTRONICS (Wide 7-col asymmetric split) */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 180, damping: 22 }}
              whileHover={{ y: -6 }}
              className="lg:col-span-7 group rounded-3xl border border-brand-200/80 bg-white overflow-hidden shadow-soft hover:shadow-soft-lg transition-all grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-7 p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 border border-brand-100 px-3 py-1 text-[11px] font-semibold text-brand-700 mb-4">
                    <Cpu className="h-3.5 w-3.5" />
                    01 · Hardware & Electronics
                  </span>
                  <h3 className="font-display text-2xl sm:text-[1.7rem] font-extrabold text-navy-900 mb-3">
                    Circuits, PCBs & working prototypes.
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    Arduino Uno builds, sensor integration, motor drivers, relay automation, custom
                    PCB design, and hardware debugging built cleanly from schematic to bench.
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {['Arduino', 'PCB Design', 'Sensors', 'Robotics'].map((t) => (
                      <span key={t} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-mono text-slate-700">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  to="/services/hardware-electronics"
                  className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 group-hover:text-brand-700"
                >
                  Explore Service
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
              <div className="pj-hw-stage sm:col-span-5 relative bg-skywash-50 flex flex-col items-center justify-center p-5 gap-2 border-t sm:border-t-0 sm:border-l border-slate-100">
                <img
                  src="/images/arduino-uno.jpg"
                  alt="Arduino Uno hardware prototype"
                  className="pj-hw-img w-40 sm:w-44 h-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-2"
                />
                <img
                  src="/images/breadboard.jpg"
                  alt="Breadboard circuit wiring"
                  className="pj-hw-img w-36 sm:w-40 h-auto object-contain mix-blend-multiply -mt-2 transition-transform duration-500 group-hover:scale-105 group-hover:rotate-2"
                />
              </div>
            </motion.div>

            {/* B. EMBEDDED SYSTEMS & IoT (5-col soft-blue highlight card with floating ESP32) */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 180, damping: 22, delay: 0.06 }}
              whileHover={{ y: -6 }}
              onHoverStart={() => setEspHovered(true)}
              onHoverEnd={() => setEspHovered(false)}
              className="lg:col-span-5 group rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-600 to-brand-700 text-white p-7 sm:p-8 shadow-blue-glow flex flex-col justify-between relative overflow-hidden"
            >
              {/* Decorative subtle rings */}
              <div
                className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full border border-white/15"
                aria-hidden="true"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-semibold text-white mb-4">
                  <Wifi className={`h-3.5 w-3.5 ${espHovered ? 'animate-pulse' : ''}`} />
                  02 · Embedded Systems & IoT
                </span>
                <h3 className="font-display text-2xl font-extrabold text-white mb-2.5">
                  ESP32 firmware & connected sensors.
                </h3>
                <p className="text-sm text-brand-100 leading-relaxed mb-5">
                  Embedded C programming, I2C/SPI/UART protocols, MQTT telemetry, and real-time
                  monitoring hardware that talks smoothly to the cloud.
                </p>
              </div>

              <div className="pj-hw-stage my-3 rounded-2xl bg-white p-3 shadow-lg flex items-center justify-center relative">
                <img
                  src="/images/esp32-board.jpg"
                  alt="ESP32 connected IoT module"
                  className="pj-hw-img h-32 w-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                />
                <span className="pj-hw-badge absolute top-2.5 right-2.5 rounded-full bg-brand-50 border border-brand-200 px-2 py-0.5 text-[10px] font-mono font-semibold text-brand-700">
                  Wi-Fi + BLE
                </span>
              </div>

              <Link
                to="/services/embedded-systems"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white"
              >
                Explore Service
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* C. WEB & DIGITAL DEVELOPMENT (5-col laptop mockup composition) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 180, damping: 22 }}
              whileHover={{ y: -6 }}
              className="lg:col-span-5 group rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-soft hover:shadow-soft-lg flex flex-col justify-between"
            >
              <div className="relative h-52 overflow-hidden bg-slate-100 border-b border-slate-100">
                <img
                  src="/images/project-web.jpg"
                  alt="Laptop displaying clean web dashboard UI"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-[11px] font-semibold text-sky-700 mb-3">
                  <Globe className="h-3.5 w-3.5" />
                  03 · Web & Digital Development
                </span>
                <h3 className="font-display text-2xl font-extrabold text-navy-900 mb-2.5">
                  Modern websites & admin dashboards.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  Responsive business sites, portfolios, landing pages, database-backed web apps,
                  and companion dashboards built with React and TypeScript.
                </p>
                <Link
                  to="/services/web-digital-development"
                  className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 group-hover:text-brand-700"
                >
                  Explore Service
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>

            {/* D. CUSTOM PROJECT DEVELOPMENT (7-col creative workshop illustration + photo) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 180, damping: 22, delay: 0.06 }}
              whileHover={{ y: -6 }}
              className="lg:col-span-7 group rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-soft hover:shadow-soft-lg grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-6 p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-800 mb-4">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    04 · Custom Projects
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-navy-900 mb-3">
                    School, college, or a quirky idea?
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    Share your assignment, science fair concept, hobby build, or side project — even
                    if it mixes hardware and software. We&apos;ll check if it&apos;s feasible and
                    give you an honest plan and price.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    to="/services/custom-project-development"
                    className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 group-hover:text-brand-700"
                  >
                    Explore Service
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/start-project?category=Other%20%2F%20Custom%20Project"
                    className="text-xs font-semibold text-slate-500 hover:text-navy-900 underline underline-offset-4"
                  >
                    Pitch a custom idea
                  </Link>
                </div>
              </div>
              <div className="sm:col-span-6 bg-skywash-50 border-t sm:border-t-0 sm:border-l border-slate-100 p-6 flex items-center justify-center">
                <CustomWorkshopArt className="w-full max-w-[300px] h-auto transition-transform duration-500 group-hover:scale-105" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Wave divider: Soft Blue -> White */}
      <SectionDivider topColor="#f0f7ff" bottomColor="#ffffff" variant="wave" />

      {/* ===================================================================== */}
      {/* 3. INTERACTIVE HORIZONTAL SLIDING PROJECT SHOWCASE                    */}
      {/* ===================================================================== */}
      <section className="relative bg-white py-20 sm:py-24 overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
            <SectionHeading
              eyebrow="Project Showcase"
              title="Real hardware concepts, documented cleanly."
              description="Slide through our engineering showcase spanning IoT, robotics, embedded systems, automation, and web dashboards."
            />
            <Link
              to="/projects"
              className="link-underline inline-flex items-center gap-2 text-sm font-bold text-brand-700 shrink-0"
            >
              View all & filter
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mb-8 inline-flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900">
            <FlaskConical className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Transparency note:</strong> Entries below are clearly labelled{' '}
              <strong>Sample Projects</strong> — ready to be replaced with verified client builds.
            </span>
          </div>

          <ProjectCarousel projects={projectsData} />
        </div>
      </section>

      {/* Angle divider: White -> Light Grey */}
      <SectionDivider topColor="#ffffff" bottomColor="#f4f6fa" variant="angle" />

      {/* ===================================================================== */}
      {/* 4. HOW IT WORKS — SCROLL-ANIMATED 6-STEP TIMELINE                     */}
      {/* ===================================================================== */}
      <section className="relative bg-[#f4f6fa] py-20 sm:py-28 overflow-hidden">
        {/* Subtle decorative microchip on desktop */}
        <div className="pointer-events-none hidden xl:block absolute top-14 left-12 w-20 opacity-25">
          <MicrochipArt className="w-full h-auto" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="mb-16">
            <SectionHeading
              eyebrow="How It Works"
              title="From first sketch to working delivery."
              description="A friendly, structured six-step process so you always know scope, timeline, cost, and build progress."
              align="center"
            />
          </div>

          <ProcessTimeline />

          <div className="mt-12 text-center">
            <Link
              to="/process"
              className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 bg-white px-6 py-3 text-sm font-bold text-navy-900 hover:border-brand-400 hover:text-brand-700 transition-colors shadow-sm"
            >
              Read full process & FAQ
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Curve divider: Light Grey -> White */}
      <SectionDivider topColor="#f4f6fa" bottomColor="#ffffff" variant="curve" flip />

      {/* ===================================================================== */}
      {/* 5. ABOUT WORKSHOP — EDITORIAL SPLIT WITH REAL DESK PHOTO              */}
      {/* ===================================================================== */}
      <section className="relative bg-white py-20 sm:py-24 overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, x: -26 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 relative"
            >
              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-soft-lg bg-skywash-50">
                <img
                  src="/images/workshop-desk.jpg"
                  alt="ProjectJr bright electronics and web engineering workshop desk"
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
              </div>
              {/* Floating mini badge */}
              <div className="hidden sm:flex absolute -bottom-5 -right-5 items-center gap-3 rounded-2xl bg-white border border-slate-200 px-5 py-3.5 shadow-soft-lg">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Wrench className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-navy-900">Built to Work</p>
                  <p className="text-xs text-slate-500">Hardware + Software Bench</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 26 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6"
            >
              <SectionHeading
                eyebrow="About ProjectJr"
                title="Built for students, makers, and practical ideas."
                description="Run by a set of jobless engineering students who love tinkering, soldering, and debugging — ProjectJr focuses on doable school models, college mini-projects, Arduino & ESP32 circuits, websites, and custom builds whenever feasible."
              />

              <div className="mt-7 space-y-3.5">
                {[
                  ['Honest feasibility checks', 'If a project fits the budget, parts, and deadline, we take it on — and if not, we say so upfront.'],
                  ['Friendly, clear explanations', 'Simple wiring and clean code so you can actually understand and demo how your project works.'],
                  ['Hardware + websites in one place', 'Need a sensor circuit, a basic website, or both together? Send one brief and we handle it.'],
                ].map(([heading, body]) => (
                  <div key={heading} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-navy-900">{heading}</p>
                      <p className="text-sm text-slate-600">{body}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 px-6 py-3 text-sm font-bold text-navy-900 hover:border-brand-400 hover:text-brand-700 transition-colors"
                >
                  More about us
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. VIBRANT BLUE CTA BANNER                                            */}
      {/* ===================================================================== */}
      <section className="relative bg-white pb-20 sm:pb-28 pt-6">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="relative overflow-hidden rounded-[2rem] bg-brand-600 px-7 py-12 sm:px-14 sm:py-16 text-center shadow-blue-glow"
          >
            <div className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-brand-500/50 blur-2xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-sky-400/35 blur-2xl" aria-hidden="true" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <span className="inline-block rounded-full bg-white/15 border border-white/25 px-4 py-1 tech-label text-[11px] font-semibold text-white mb-4">
                Start Today
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.7rem] font-extrabold text-white tracking-tight leading-tight">
                Have a school, college, or custom project idea?
              </h2>
              <p className="mt-4 text-brand-100 text-base sm:text-lg leading-relaxed">
                Projects start as low as <strong className="text-white">₹500*</strong> (excluding
                material cost). Send your topic, rough sketch, or deadline through our 5-step form
                and track progress live on the Project Status portal.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.94 }}>
                  <Link
                    to="/start-project"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-bold text-brand-700 shadow-lg hover:bg-brand-50 transition-colors"
                  >
                    Start Your Project
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </motion.div>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  Contact Us Directly
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};
