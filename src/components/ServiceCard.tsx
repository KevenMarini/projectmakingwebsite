import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, Cpu, Layers, Sparkles } from 'lucide-react';
import type { ServiceItem } from '../data/services';
import { TiltCard } from './TiltCard';

const iconMap = {
  hardware: Cpu,
  embedded: Layers,
  web: Code2,
  custom: Sparkles,
};

interface ServiceCardProps {
  service: ServiceItem;
  index: number;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, index }) => {
  const Icon = iconMap[service.categoryKey];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <TiltCard className="h-full">
        <div className="group h-full flex flex-col justify-between rounded-2xl border border-white/10 bg-charcoal-900/75 backdrop-blur-md p-6 sm:p-7 hover:border-cyanx-400/35 transition-colors">
          <div>
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyanx-400/25 bg-cyanx-500/10 text-cyanx-300 group-hover:bg-cyanx-500/15 transition-colors">
                <Icon className="h-5 w-5" />
              </div>
              <span className="tech-label text-[10px] text-slate-500 border border-white/10 rounded-full px-2.5 py-1">
                {service.categoryCode}
              </span>
            </div>

            <p className="tech-label text-[10px] text-cyanx-400 mb-1.5">{service.categoryLabel}</p>
            <h3 className="font-display text-xl font-semibold text-white mb-3 group-hover:text-cyanx-200 transition-colors">
              {service.title}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              {service.shortDescription}
            </p>

            {/* Preview capabilities */}
            <div className="mb-5">
              <p className="tech-label text-[10px] text-slate-500 mb-2.5">Key Capabilities</p>
              <ul className="space-y-1.5 text-sm text-slate-300">
                {service.includedItems.slice(0, 4).map((cap) => (
                  <li key={cap} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyanx-400" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Example application chip */}
            <div className="rounded-xl bg-obsidian/70 border border-white/5 px-3.5 py-2.5 mb-6">
              <span className="tech-label text-[9px] text-slate-500 block mb-1">Example Application</span>
              <p className="text-xs text-slate-300">{service.exampleApplications[0]}</p>
            </div>
          </div>

          <Link
            to={`/services/${service.slug}`}
            className="inline-flex items-center justify-between w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-white group-hover:border-cyanx-400/40 group-hover:bg-cyanx-500/10 group-hover:text-cyanx-200 transition-all"
          >
            <span>Explore Service</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </TiltCard>
    </motion.div>
  );
};
