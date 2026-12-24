import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Info,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { siteConfig } from '../config/site';
import { SectionHeading } from '../components/SectionHeading';
import { SeoHead } from '../components/SeoHead';

export const ContactPage: React.FC = () => {
  const channels = [
    {
      icon: Mail,
      label: 'Business Email',
      value: siteConfig.contact.email,
      href: `mailto:${siteConfig.contact.email}`,
      action: 'Send an Email',
      external: false,
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: siteConfig.contact.whatsappNumber,
      href: siteConfig.contact.whatsappHref,
      action: 'Chat on WhatsApp',
      external: true,
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      value: 'Connect professionally',
      href: siteConfig.contact.linkedinUrl,
      action: 'Open LinkedIn',
      external: true,
    },
    {
      icon: Instagram,
      label: 'Instagram',
      value: 'Follow builds & updates',
      href: siteConfig.contact.instagramUrl,
      action: 'Open Instagram',
      external: true,
    },
  ];

  return (
    <>
      <SeoHead
        title="Contact ProjectJr"
        description="Reach ProjectJr via email, WhatsApp, LinkedIn, Instagram, or submit a detailed project enquiry."
      />

      <section className="relative bg-white pt-32 pb-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-drafting-grid opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Contact"
            title="Got a project? Ask if it's doable."
            description="Need a school science project, college mini-project, Arduino circuit, or simple website? Message us anytime and we'll give you an honest answer."
          />

          <div className="mt-6 inline-flex items-start gap-2.5 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs text-brand-900 max-w-2xl">
            <Info className="h-4 w-4 shrink-0 text-brand-600 mt-0.5" />
            <span>{siteConfig.contact.placeholderNotice}</span>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {channels.map((ch) => (
              <a
                key={ch.label}
                href={ch.href}
                target={ch.external ? '_blank' : undefined}
                rel={ch.external ? 'noreferrer' : undefined}
                className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-soft hover:shadow-soft-lg hover:border-brand-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 mb-5">
                    <ch.icon className="h-5 w-5" />
                  </div>
                  <p className="tech-label text-[10px] font-semibold text-slate-500 mb-1">
                    {ch.label}
                  </p>
                  <p className="font-display text-xl font-bold text-navy-900 group-hover:text-brand-700 transition-colors break-all">
                    {ch.value}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600">
                  {ch.action}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            ))}
          </div>

          <div className="mt-10 rounded-3xl bg-brand-600 p-8 sm:p-10 text-white shadow-blue-glow flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-brand-100 mb-2">
                <MapPin className="h-4 w-4" />
                {siteConfig.contact.locationLabel}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Ready to share full project requirements?
              </h2>
              <p className="mt-2 text-sm text-brand-100 max-w-xl">
                Submit sketches, pick your budget and timeline, and get a unique reference number instantly.
              </p>
            </div>
            <Link
              to="/start-project"
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-brand-700 shadow-lg hover:bg-brand-50 transition-colors"
            >
              Start Your Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
