import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Cpu, FlaskConical, Terminal } from 'lucide-react';
import { projectsData } from '../data/projects';
import { SeoHead } from '../components/SeoHead';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams();
  const project = projectsData.find((p) => p.slug === slug);

  if (!project) {
    return (
      <section className="bg-white pt-36 pb-24 text-center px-5">
        <h1 className="font-display text-3xl font-bold text-navy-900 mb-4">Project not found</h1>
        <Link to="/projects" className="font-semibold text-brand-600 hover:underline">
          ← Back to all projects
        </Link>
      </section>
    );
  }

  return (
    <>
      <SeoHead title={`${project.title} (Sample Project)`} description={project.shortDescription} />

      <section className="bg-white pt-32 pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-700 mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-3 py-1 text-[11px] font-mono font-semibold text-amber-800 uppercase">
              <FlaskConical className="h-3.5 w-3.5 text-amber-600" />
              Sample Project / Placeholder
            </span>
            <span className="rounded-full bg-brand-50 border border-brand-200 px-3 py-1 tech-label text-[10px] font-semibold text-brand-700">
              {project.category}
            </span>
            <span className="font-mono text-xs text-slate-500">{project.code}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-navy-900 leading-tight max-w-4xl">
            {project.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
            {project.shortDescription}
          </p>

          {/* Hero Project Image */}
          <div className="mt-9 aspect-[16/9] w-full rounded-3xl overflow-hidden border border-slate-200 shadow-soft-lg bg-skywash-50">
            <img
              src={project.image}
              alt={project.title}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Problem / Objective / Solution */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: '01 · Problem Statement', text: project.problemStatement },
              { label: '02 · Project Objective', text: project.objective },
              { label: '03 · Proposed Solution', text: project.proposedSolution },
            ].map((block) => (
              <div
                key={block.label}
                className="rounded-3xl border border-slate-200 bg-skywash-50 p-6"
              >
                <p className="tech-label text-[10px] font-semibold text-brand-700 mb-3">
                  {block.label}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{block.text}</p>
              </div>
            ))}
          </div>

          {/* Hardware BOM & Software Stack */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-soft">
              <h2 className="font-display text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
                <Cpu className="h-5 w-5 text-brand-600" />
                Hardware Components
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {project.hardwareComponents.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-soft">
              <h2 className="font-display text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
                <Terminal className="h-5 w-5 text-sky-600" />
                Software & Technologies
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {project.softwareStack.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Development Process */}
          <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-7">
            <h2 className="font-display text-xl font-bold text-navy-900 mb-5">Development Process</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {project.developmentProcess.map((p, idx) => (
                <div
                  key={p.step}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <span className="font-mono text-xs font-bold text-brand-600">0{idx + 1}</span>
                  <h3 className="font-bold text-navy-900 text-sm mt-1.5 mb-1">{p.step}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Gallery */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {project.mediaPlaceholders.map((m) => (
              <div
                key={m.label}
                className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-soft"
              >
                <div className="aspect-[16/10] bg-skywash-50">
                  <img
                    src={m.image || project.image}
                    alt={m.caption}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-navy-900">{m.caption}</span>
                  <span className="tech-label text-[9px] text-brand-600">{m.label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Results Placeholder + CTA */}
          <div className="mt-8 rounded-3xl border border-amber-200 bg-amber-50/70 p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="tech-label text-[10px] font-semibold text-amber-800 mb-1.5">
                Final Results Slot
              </p>
              <p className="text-sm text-amber-950/85 max-w-2xl leading-relaxed">
                {project.finalResultsNote}
              </p>
            </div>
            <Link
              to="/start-project"
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 transition-colors"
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
