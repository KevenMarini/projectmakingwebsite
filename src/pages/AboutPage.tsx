import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CircuitBoard, Code2, Cpu, Wrench } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { BlueprintVisual } from '../components/BlueprintVisual';
import { SeoHead } from '../components/SeoHead';

export const AboutPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="About NEXLAB"
        description="Learn about NEXLAB — an independent engineering and digital development initiative focused on practical electronics, embedded systems, and modern web builds."
      />

      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-animated opacity-50" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="About the Studio"
                title="ENGINEERING IDEAS. BUILDING POSSIBILITIES."
                description="NEXLAB is an independent engineering and technology development studio created to bridge physical hardware prototyping and modern digital software."
              />
              <div className="mt-6 space-y-4 text-slate-300 leading-relaxed text-sm sm:text-base">
                <p>
                  Too many great concepts stall between a sketch on paper and a working build.
                  Whether you are a student turning a technical problem into a prototype, a startup
                  testing an early hardware concept, a researcher building an instrumentation rig, or
                  a small business needing a sharp web application — NEXLAB focuses on turning ideas
                  into functional, testable systems.
                </p>
                <p className="text-slate-400">
                  We do not pretend to be a massive corporation or claim inflated milestones. We are
                  a hands-on, engineering-first initiative built around practical circuit design,
                  experimentation, debugging, clean firmware, and responsive web development.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to="/start-project"
                  className="btn-cyber inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-6 py-3 text-sm font-semibold text-white"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-slate-200 hover:border-cyanx-400/40"
                >
                  Explore Capabilities
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/12] rounded-2xl overflow-hidden border border-cyanx-400/25 shadow-2xl">
                <BlueprintVisual kind="custom" label="INDEPENDENT STUDIO // HW + SW" />
              </div>
            </div>
          </div>

          {/* Core Focus Cards */}
          <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: CircuitBoard,
                title: 'Practical Electronics',
                text: 'Clean schematics, thoughtful power rails, protection diodes, and breadboard-to-PCB workflows.',
              },
              {
                icon: Cpu,
                title: 'Embedded Problem-Solving',
                text: 'Readable Embedded C/C++ firmware, reliable sensor loops, and serial/MQTT debugging.',
              },
              {
                icon: Code2,
                title: 'Modern Web Engineering',
                text: 'Fast, responsive React + TypeScript interfaces, admin portals, and REST/database backends.',
              },
              {
                icon: Wrench,
                title: 'Hands-On Iteration',
                text: 'Testing under realistic conditions, transparent troubleshooting, and clear handoff notes.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-white/10 bg-charcoal-900/70 p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyanx-400/25 bg-cyanx-500/10 text-cyanx-300 mb-4">
                  <card.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white mb-2">{card.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{card.text}</p>
              </div>
            ))}
          </div>

          {/* Primary Tools & Platforms */}
          <div className="mt-16 rounded-2xl border border-white/10 bg-charcoal-900/60 p-6 sm:p-8">
            <p className="tech-label text-[10px] text-cyanx-400 mb-3">Platforms & Toolchain</p>
            <h2 className="font-display text-2xl font-semibold text-white mb-6">
              Technologies we work with regularly.
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {[
                'Arduino',
                'ESP32 / ESP8266',
                'KiCad PCB Design',
                'Embedded C / C++',
                'PlatformIO',
                'I2C / SPI / UART',
                'MQTT / HTTP APIs',
                'Sensor Integration',
                'Motor Control & Relays',
                'React',
                'TypeScript',
                'Tailwind CSS',
                'Node.js & Express',
                'SQLite / Supabase',
              ].map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-white/10 bg-obsidian/70 px-3.5 py-2 text-xs font-mono text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
