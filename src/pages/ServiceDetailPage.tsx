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
      <section className="bg-white pt-36 pb-24 text-center px-5">
        <h1 className="font-display text-3xl font-bold text-navy-900 mb-4">Service not found</h1>
        <Link to="/services" className="font-semibold text-brand-600 hover:underline">
          ← Back to all services
        </Link>
      </section>
    );
  }

  return (
    <>
      <SeoHead title={service.title} description={service.shortDescription} />

      <section className="bg-white pt-32 pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-700 mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Services
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 border border-brand-200 px-3.5 py-1 tech-label text-[10px] font-semibold text-brand-700 mb-4">
                <span>{service.categoryLabel}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-navy-900 leading-tight mb-5">
                {service.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-7">
                {service.fullDescription}
              </p>

              <div className="flex flex-wrap gap-2 mb-8">
                {service.typicalTech.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-brand-200 bg-skywash-50 px-3 py-1.5 text-xs font-mono font-medium text-brand-700"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <Link
                to={`/start-project?category=${encodeURIComponent(service.enquiryCategory)}`}
                className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 transition-colors"
              >
                Request This Service
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/11] rounded-3xl overflow-hidden border border-slate-200 shadow-soft-lg">
                <BlueprintVisual kind={service.visualType} label={service.categoryLabel.toUpperCase()} />
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 rounded-3xl border border-slate-200 bg-white p-7 shadow-soft">
              <h2 className="font-display text-xl font-bold text-navy-900 mb-5 flex items-center gap-2">
                <Layers className="h-5 w-5 text-brand-600" />
                Included Capabilities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {service.includedItems.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-brand-200 bg-skywash-50 p-7">
              <h2 className="font-display text-xl font-bold text-navy-900 mb-5">Deliverables</h2>
              <ul className="space-y-3 text-sm text-slate-700">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-7">
            <h2 className="font-display text-xl font-bold text-navy-900 mb-4">Example Applications</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {service.exampleApplications.map((app) => (
                <div
                  key={app}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700"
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
