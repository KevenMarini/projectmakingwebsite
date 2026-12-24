import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Layers } from 'lucide-react';
import { servicesData } from '../data/services';
import { BlueprintVisual } from '../components/BlueprintVisual';
import { SeoHead } from '../components/SeoHead';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams();
  const service = servicesData.find((s) => s.slug === slug);

  if (!service) {
    return (
      <section className="pt-36 pb-24 text-center px-5">
        <h1 className="font-display text-3xl text-white mb-4">Service not found</h1>
        <Link to="/services" className="text-cyanx-300 hover:underline">
          ← Back to all services
        </Link>
      </section>
    );
  }

  return (
    <>
      <SeoHead title={service.title} description={service.shortDescription} />

      <section className="pt-32 pb-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyanx-300 mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Services
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 tech-label text-cyanx-400 mb-3">
                <span>{service.categoryCode}</span>
                <span className="h-1 w-1 rounded-full bg-cyanx-400" />
                <span>{service.categoryLabel}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight mb-5">
                {service.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-8">
                {service.fullDescription}
              </p>

              <div className="flex flex-wrap gap-2 mb-8">
                {service.typicalTech.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-cyanx-400/20 bg-cyanx-500/[0.07] px-3 py-1.5 text-xs font-mono text-cyanx-200"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <Link
                to={`/start-project?category=${encodeURIComponent(service.enquiryCategory)}`}
                className="btn-cyber inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(6,182,212,0.28)]"
              >
                Request This Service
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/11] rounded-2xl overflow-hidden border border-cyanx-400/25 shadow-2xl">
                <BlueprintVisual kind={service.visualType} label={service.categoryLabel.toUpperCase()} />
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Included Capabilities */}
            <div className="md:col-span-2 rounded-2xl border border-white/10 bg-charcoal-900/70 p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-white mb-5 flex items-center gap-2">
                <Layers className="h-5 w-5 text-cyanx-400" />
                Included Capabilities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {service.includedItems.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyanx-400 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Typical Deliverables */}
            <div className="rounded-2xl border border-white/10 bg-charcoal-900/70 p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-white mb-5">Deliverables</h2>
              <ul className="space-y-3 text-sm text-slate-300">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric-400" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Example Applications */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-charcoal-900/55 p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-white mb-4">Example Applications</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {service.exampleApplications.map((app) => (
                <div
                  key={app}
                  className="rounded-xl border border-white/10 bg-obsidian/60 px-4 py-3 text-sm text-slate-300"
                >
                  {app}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
