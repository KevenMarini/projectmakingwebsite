import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Cpu, FlaskConical, Terminal } from 'lucide-react';
import { projectsData } from '../data/projects';
import { BlueprintVisual } from '../components/BlueprintVisual';
import { SeoHead } from '../components/SeoHead';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams();
  const project = projectsData.find((p) => p.slug === slug);

  if (!project) {
    return (
      <section className="pt-36 pb-24 text-center px-5">
        <h1 className="font-display text-3xl text-white mb-4">Project blueprint not found</h1>
        <Link to="/projects" className="text-cyanx-300 hover:underline">
          ← Back to all projects
        </Link>
      </section>
    );
  }

  return (
    <>
      <SeoHead title={`${project.title} (Sample Concept)`} description={project.shortDescription} />

      <section className="pt-32 pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyanx-300 mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>

          {/* Header */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-400/35 px-3 py-1 text-[11px] font-mono text-amber-300 uppercase">
              <FlaskConical className="h-3.5 w-3.5" />
              Sample Concept / Placeholder
            </span>
            <span className="tech-label text-[10px] text-cyanx-400 border border-cyanx-400/25 rounded-full px-3 py-1">
              {project.category}
            </span>
            <span className="font-mono text-xs text-slate-500">{project.code}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight max-w-4xl">
            {project.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
            {project.shortDescription}
          </p>

          {/* Main Visual */}
          <div className="mt-9 aspect-[16/9] w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <BlueprintVisual kind={project.visualType} label={`${project.code} // SAMPLE ARCHITECTURE`} />
          </div>

          {/* Problem / Objective / Solution */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: '01 // Problem Statement', text: project.problemStatement },
              { label: '02 // Project Objective', text: project.objective },
              { label: '03 // Proposed Solution', text: project.proposedSolution },
            ].map((block) => (
              <div
                key={block.label}
                className="rounded-2xl border border-white/10 bg-charcoal-900/70 p-6"
              >
                <p className="tech-label text-[10px] text-cyanx-400 mb-3">{block.label}</p>
                <p className="text-sm text-slate-300 leading-relaxed">{block.text}</p>
              </div>
            ))}
          </div>

          {/* Hardware BOM & Software Stack */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-white/10 bg-charcoal-900/70 p-6 sm:p-7">
              <h2 className="font-display text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Cpu className="h-5 w-5 text-cyanx-400" />
                Hardware Components
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                {project.hardwareComponents.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyanx-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-charcoal-900/70 p-6 sm:p-7">
              <h2 className="font-display text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Terminal className="h-5 w-5 text-electric-400" />
                Software & Technologies
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                {project.softwareStack.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Development Process */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-charcoal-900/70 p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-white mb-5">Development Process</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {project.developmentProcess.map((p, idx) => (
                <div
                  key={p.step}
                  className="rounded-xl border border-white/10 bg-obsidian/65 p-4"
                >
                  <span className="font-mono text-xs text-cyanx-400">0{idx + 1}</span>
                  <h3 className="font-medium text-white text-sm mt-1.5 mb-1">{p.step}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{p.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Media Placeholders */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {project.mediaPlaceholders.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-white/10 bg-charcoal-900/60 overflow-hidden"
              >
                <div className="aspect-[16/10]">
                  <BlueprintVisual kind={m.visualType} label={m.label} />
                </div>
                <p className="px-4 py-3 text-xs text-slate-400 border-t border-white/10">{m.caption}</p>
              </div>
            ))}
          </div>

          {/* Results Placeholder + CTA */}
          <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-500/[0.05] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="tech-label text-[10px] text-amber-300 mb-1.5">Final Results Slot</p>
              <p className="text-sm text-amber-100/85 max-w-2xl leading-relaxed">
                {project.finalResultsNote}
              </p>
            </div>
            <Link
              to="/start-project"
              className="btn-cyber shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-5 py-3 text-sm font-semibold text-white"
            >
              Build Something Similar
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
