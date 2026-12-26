import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CircuitBoard, Code2, Cpu, Wrench } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SeoHead } from '../components/SeoHead';

export const AboutPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="About ProjectJr"
        description="Meet ProjectJr — a friendly workshop building school, college, electronics, Arduino, ESP32, and web projects whenever feasible."
      />

      <section className="relative bg-white pt-32 pb-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-drafting-grid opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <SectionHeading
                eyebrow="About ProjectJr"
                title="Projects for school, college, and custom ideas."
                description="ProjectJr is run by a bunch of jobless engineering students with way too much free time and a love for building — taking on school demos, college mini-projects, websites, and custom ideas whenever feasible."
              />
              <div className="mt-6 space-y-4 text-slate-600 leading-relaxed text-sm sm:text-base">
                <p>
                  We&apos;re basically a set of jobless engineering students who&apos;d rather be
                  wiring sensors, flashing ESP32 boards, and fixing bugs than just scrolling all
                  day. No big corporate office or fancy buzzwords — just people who genuinely enjoy
                  making things work.
                </p>
                <p>
                  Whether you are a school student preparing a science exhibition model, a college
                  student needing a working Arduino or ESP32 mini-project, or someone with an
                  electronics or website idea — send it our way and we&apos;ll see if we can build
                  it within your budget and timeline.
                </p>
                <p>
                  We keep things honest and simple: no inflated claims, no confusing jargon, and
                  straightforward communication. If a project is feasible, we build it cleanly and
                  help you understand how it works; if something isn&apos;t doable in time, we&apos;ll
                  tell you upfront.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to="/start-project"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700"
                >
                  Start Your Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 px-6 py-3 text-sm font-bold text-navy-900 hover:border-brand-400"
                >
                  Explore Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-soft-lg bg-skywash-50">
                <img
                  src="/images/workshop-desk.jpg"
                  alt="ProjectJr electronics workshop desk"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: CircuitBoard,
                title: 'Practical Electronics',
                text: 'Clean schematics, breadboard testing, thoughtful power rails, and PCB layouts.',
              },
              {
                icon: Cpu,
                title: 'Embedded Problem-Solving',
                text: 'Readable Embedded C/C++ firmware, sensor loops, and serial/MQTT debugging.',
              },
              {
                icon: Code2,
                title: 'Modern Web Engineering',
                text: 'Fast, responsive React + TypeScript interfaces, admin portals, and APIs.',
              },
              {
                icon: Wrench,
                title: 'Hands-On Iteration',
                text: 'Bench verification, transparent troubleshooting, and clear handoff notes.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-3xl border border-slate-200 bg-skywash-50 p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-brand-200 text-brand-600 shadow-sm mb-4">
                  <card.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-navy-900 mb-2">{card.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{card.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 rounded-3xl border border-slate-200 bg-white p-8 shadow-soft">
            <p className="tech-label text-[10px] font-semibold text-brand-700 mb-2">
              Platforms & Toolchain
            </p>
            <h2 className="font-display text-2xl font-bold text-navy-900 mb-5">
              Tools we build with regularly.
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {[
                'Arduino Uno / Nano / Mega',
                'ESP32 / ESP8266',
                'KiCad PCB Design',
                'Embedded C / C++',
                'PlatformIO',
                'I2C / SPI / UART',
                'MQTT / HTTP APIs',
                'Sensors & Actuators',
                'Motor Control & Relays',
                'React & TypeScript',
                'Tailwind CSS',
                'Node.js & Express',
                'SQLite / Supabase',
              ].map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-mono font-medium text-slate-700"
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
