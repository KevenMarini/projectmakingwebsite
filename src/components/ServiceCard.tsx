import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, Cpu, Layers, Sparkles } from 'lucide-react';
import type { ServiceItem } from '../data/services';

const iconMap = {
  hardware: Cpu,
  embedded: Layers,
  web: Code2,
  custom: Sparkles,
};

const imageMap: Record<string, string> = {
  hardware: '/images/breadboard.jpg',
  embedded: '/images/project-iot.jpg',
  web: '/images/project-web.jpg',
  custom: '/images/workshop-desk.jpg',
};

interface ServiceCardProps {
  service: ServiceItem;
  index: number;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, index }) => {
  const Icon = iconMap[service.categoryKey];
  const img = imageMap[service.categoryKey];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: 'spring', stiffness: 200, damping: 22, delay: index * 0.06 }}
      whileHover={{ y: -6, transition: { type: 'spring', stiffness: 320, damping: 18 } }}
      className="h-full"
    >
      <div className="group h-full flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-soft hover:shadow-soft-lg hover:border-brand-200 transition-all duration-300">
        <div>
          <div className="relative h-52 overflow-hidden bg-skywash-50 border-b border-slate-100">
            <img
              src={img}
              alt={service.title}
              loading="lazy"
              className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                service.categoryKey === 'hardware'
                  ? 'object-contain p-4 bg-white'
                  : 'object-cover'
              }`}
            />
            <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-slate-200 px-3 py-1 tech-label text-[10px] font-semibold text-brand-700 shadow-sm">
              <Icon className="h-3.5 w-3.5" />
              {service.categoryLabel}
            </span>
          </div>

          <div className="p-6 sm:p-7">
            <h3 className="font-display text-xl font-bold text-navy-900 mb-2.5 group-hover:text-brand-700 transition-colors">
              {service.title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              {service.shortDescription}
            </p>

            <ul className="space-y-1.5 text-sm text-slate-700 mb-5">
              {service.includedItems.slice(0, 4).map((cap) => (
                <li key={cap} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl bg-skywash-50 border border-brand-100 px-3.5 py-2.5 mb-5">
              <span className="tech-label text-[9px] font-semibold text-brand-700 block mb-0.5">
                Example Build
              </span>
              <p className="text-xs text-slate-700">{service.exampleApplications[0]}</p>
            </div>
          </div>
        </div>

        <div className="px-6 sm:px-7 pb-6 sm:pb-7">
          <Link
            to={`/services/${service.slug}`}
            className="inline-flex items-center justify-between w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-navy-900 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-all"
          >
            <span>Explore Service</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
