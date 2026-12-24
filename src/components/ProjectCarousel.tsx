import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, FlaskConical } from 'lucide-react';
import type { ProjectConcept } from '../data/projects';

interface ProjectCarouselProps {
  projects: ProjectConcept[];
}

/**
 * Interactive horizontal sliding project showcase with:
 * - Previous / Next arrow buttons
 * - Smooth drag-to-scroll on desktop
 * - Native touch scroll-snap on mobile/tablet
 * - Hover image zoom & spring lift
 */
export const ProjectCarousel: React.FC<ProjectCarouselProps> = ({ projects }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0, moved: false });

  const scrollByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.82, 440);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || e.pointerType === 'touch') return;
    setIsDragging(true);
    dragState.current = { startX: e.pageX, scrollLeft: el.scrollLeft, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !trackRef.current) return;
    const delta = e.pageX - dragState.current.startX;
    if (Math.abs(delta) > 6) dragState.current.moved = true;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - delta;
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="relative">
      {/* Control Buttons */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <p className="text-xs font-mono uppercase tracking-[0.12em] text-slate-500">
          Drag or use arrows to explore →
        </p>
        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => scrollByCard(-1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-navy-900 shadow-sm hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            aria-label="Previous projects"
          >
            <ArrowLeft className="h-4 w-4" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => scrollByCard(1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-navy-900 shadow-sm hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700 transition-colors"
            aria-label="Next projects"
          >
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Horizontal Sliding Track */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 -mx-5 px-5 sm:mx-0 sm:px-0 ${
          isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
      >
        {projects.map((project, idx) => (
          <motion.article
            key={project.slug}
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24) }}
            whileHover={{ y: -6, transition: { type: 'spring', stiffness: 320, damping: 20 } }}
            className={`group snap-start shrink-0 rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-soft hover:shadow-soft-lg hover:border-brand-200 transition-all flex flex-col justify-between ${
              idx % 2 === 0 ? 'w-[86vw] sm:w-[400px] lg:w-[430px]' : 'w-[82vw] sm:w-[360px] lg:w-[385px]'
            }`}
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                <img
                  src={project.image}
                  alt={project.title}
                  draggable={false}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-amber-300/90 px-2.5 py-1 text-[10px] font-mono font-semibold text-amber-800 uppercase shadow-sm">
                  <FlaskConical className="h-3 w-3 text-amber-600" />
                  Sample
                </div>
                <span className="absolute bottom-3 left-3.5 rounded-full bg-white/92 border border-slate-200 px-3 py-1 text-[10px] font-mono font-semibold text-brand-700 shadow-sm">
                  {project.category}
                </span>
              </div>

              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-navy-900 group-hover:text-brand-700 transition-colors leading-snug mb-2">
                  {project.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {project.shortDescription}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-mono text-slate-700"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 pb-6">
              <Link
                to={`/projects/${project.slug}`}
                onClick={(e) => {
                  if (dragState.current.moved) e.preventDefault();
                }}
                className="inline-flex w-full items-center justify-between rounded-xl border border-slate-200 bg-skywash-50 px-4 py-2.5 text-sm font-semibold text-navy-900 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-all"
              >
                <span>Explore Blueprint</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
};
