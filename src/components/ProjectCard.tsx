import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import type { ProjectConcept } from '../data/projects';
import { BlueprintVisual } from './BlueprintVisual';
import { TiltCard } from './TiltCard';

interface ProjectCardProps {
  project: ProjectConcept;
  index?: number;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, index = 0 }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      className="h-full"
    >
      <TiltCard className="h-full">
        <article className="group h-full flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-charcoal-900/75 backdrop-blur-md hover:border-cyanx-400/35 transition-colors">
          {/* Visual Header */}
          <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10">
            <div className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]">
              <BlueprintVisual kind={project.visualType} />
            </div>

            {/* Honest Sample Label */}
            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-obsidian/90 border border-amber-400/40 px-2.5 py-1 text-[10px] font-mono tracking-[0.1em] text-amber-300 uppercase backdrop-blur-md">
              <FlaskConical className="h-3 w-3" />
              Sample Concept
            </div>

            <div className="absolute top-3 right-3 rounded-md bg-obsidian/85 border border-white/10 px-2 py-0.5 text-[10px] font-mono text-slate-300">
              {project.code}
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="tech-label text-[10px] text-cyanx-400">{project.category}</span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-white mb-2.5 group-hover:text-cyanx-200 transition-colors leading-snug">
                {project.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                {project.shortDescription}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-5">
                {project.technologies.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] font-mono text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center justify-between rounded-xl border border-white/10 bg-obsidian/60 px-4 py-2.5 text-sm font-medium text-white group-hover:border-cyanx-400/40 group-hover:text-cyanx-200 transition-colors"
            >
              <span>View Project</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </article>
      </TiltCard>
    </motion.div>
  );
};
