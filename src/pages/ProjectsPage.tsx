import React, { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import {
  projectFilterCategories,
  projectsData,
  type ProjectFilterCategory,
} from '../data/projects';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectCard } from '../components/ProjectCard';
import { SeoHead } from '../components/SeoHead';

export const ProjectsPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<ProjectFilterCategory>('All Projects');

  const visibleProjects =
    activeFilter === 'All Projects'
      ? projectsData
      : projectsData.filter((p) => p.category === activeFilter);

  return (
    <>
      <SeoHead
        title="Projects & Sample Blueprints"
        description="Browse NEXLAB engineering concept blueprints across hardware, embedded systems, IoT, robotics, automation, and web development."
      />

      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-animated opacity-50" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Portfolio & Blueprints"
            title="Engineering showcase."
            description="Filter architectural concepts by domain. Every item below serves as a clearly labelled sample blueprint illustrating our hardware, firmware, and web documentation format."
          />

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-500/[0.06] px-4 py-3 text-xs sm:text-sm text-amber-200/90 max-w-3xl">
            <FlaskConical className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
            <span>
              <strong>Transparency Notice:</strong> These entries are placeholder sample concepts — no
              completed client projects, testimonials, or fabricated results are claimed here. Swap
              them with verified builds in <code className="font-mono text-amber-100">src/data/projects.ts</code> as you deliver projects.
            </span>
          </div>

          {/* Filter Buttons */}
          <div className="mt-9 flex flex-wrap gap-2">
            {projectFilterCategories.map((cat) => {
              const active = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveFilter(cat)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium border transition-colors ${
                    active
                      ? 'border-cyanx-400/50 bg-cyanx-500/15 text-cyanx-200 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                      : 'border-white/10 bg-charcoal-900/70 text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Grid */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProjects.map((project, idx) => (
              <ProjectCard key={project.slug} project={project} index={idx} />
            ))}
          </div>

          {visibleProjects.length === 0 && (
            <div className="mt-12 rounded-2xl border border-white/10 bg-charcoal-900/60 p-10 text-center text-slate-400">
              No blueprints match this filter yet.
            </div>
          )}
        </div>
      </section>
    </>
  );
};
