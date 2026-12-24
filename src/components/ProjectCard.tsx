import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import type { ProjectConcept } from '../data/projects';

interface ProjectCardProps {
  project: ProjectConcept;
  index?: number;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, index = 0 }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.28) }}
      whileHover={{ y: -6, transition: { type: 'spring', stiffness: 320, damping: 20 } }}
      className="h-full"
    >
      <article className="group h-full flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-soft hover:shadow-soft-lg hover:border-brand-200 transition-all duration-300">
        {/* Crisp Image Header */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />

          {/* Sample Concept Badge */}
          <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-amber-300/90 px-2.5 py-1 text-[10px] font-mono font-semibold tracking-[0.06em] text-amber-800 uppercase shadow-sm backdrop-blur-sm">
            <FlaskConical className="h-3 w-3 text-amber-600" />
            Sample Project
          </div>

          <div className="absolute top-3.5 right-3.5 rounded-full bg-navy-900/80 px-2.5 py-0.5 text-[10px] font-mono font-medium text-white backdrop-blur-sm">
            {project.code}
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <span className="inline-block rounded-full bg-brand-50 border border-brand-100 px-2.5 py-0.5 tech-label text-[10px] font-semibold text-brand-700 mb-2.5">
              {project.category}
            </span>
            <h3 className="font-display text-xl font-bold text-navy-900 mb-2.5 group-hover:text-brand-700 transition-colors leading-snug">
              {project.title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {project.shortDescription}
            </p>

            <div className="flex flex-wrap gap-1.5 mb-5">
              {project.technologies.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-mono text-slate-700"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center justify-between rounded-xl border border-slate-200 bg-skywash-50 px-4 py-2.5 text-sm font-semibold text-navy-900 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-all"
          >
            <span>View Project</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </article>
    </motion.div>
  );
};
