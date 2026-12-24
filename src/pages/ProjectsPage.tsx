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
        title="Projects & Sample Showcase"
        description="Browse ProjectJuniors engineering sample projects across hardware, embedded systems, IoT, robotics, automation, and web development."
      />

      <section className="relative bg-white pt-32 pb-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-drafting-grid opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Work"
            title="Project showcase & blueprints."
            description="Filter engineering concepts by domain. Every card illustrates how ProjectJuniors structures hardware, firmware, and web builds."
          />

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs sm:text-sm text-amber-900 max-w-3xl">
            <FlaskConical className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              <strong>Transparency Notice:</strong> These entries are clearly labelled{' '}
              <strong>sample projects</strong> — no fabricated clients or achievements are shown.
              Replace them with verified builds in{' '}
              <code className="font-mono text-amber-950 font-semibold">src/data/projects.ts</code> as you deliver projects.
            </span>
          </div>

          <div className="mt-9 flex flex-wrap gap-2">
            {projectFilterCategories.map((cat) => {
              const active = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveFilter(cat)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold border transition-all ${
                    active
                      ? 'border-brand-600 bg-brand-600 text-white shadow-blue-glow'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProjects.map((project, idx) => (
              <ProjectCard key={project.slug} project={project} index={idx} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
