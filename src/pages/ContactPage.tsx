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
      value: 'Follow lab updates & builds',
      href: siteConfig.contact.instagramUrl,
      action: 'Open Instagram',
      external: true,
    },
  ];

  return (
    <>
      <SeoHead
        title="Contact NEXLAB"
        description="Get in touch with NEXLAB via email, WhatsApp, LinkedIn, Instagram, or submit a detailed project enquiry."
      />

      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-animated opacity-50" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Contact"
            title="Start a conversation."
            description="Have a quick feasibility question or want to discuss a build before filling out the project brief? Reach out through any channel below."
          />

          <div className="mt-6 inline-flex items-start gap-2.5 rounded-xl border border-cyanx-400/20 bg-cyanx-500/[0.05] px-4 py-3 text-xs text-cyanx-100/85 max-w-2xl">
            <Info className="h-4 w-4 shrink-0 text-cyanx-400 mt-0.5" />
            <span>{siteConfig.contact.placeholderNotice}</span>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {channels.map((ch) => (
              <a
                key={ch.label}
                href={ch.href}
                target={ch.external ? '_blank' : undefined}
                rel={ch.external ? 'noreferrer' : undefined}
                className="group rounded-2xl border border-white/10 bg-charcoal-900/75 p-6 sm:p-7 hover:border-cyanx-400/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyanx-400/25 bg-cyanx-500/10 text-cyanx-300 mb-5">
                    <ch.icon className="h-5 w-5" />
                  </div>
                  <p className="tech-label text-[10px] text-slate-400 mb-1">{ch.label}</p>
                  <p className="font-display text-xl font-semibold text-white group-hover:text-cyanx-200 transition-colors break-all">
                    {ch.value}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-cyanx-300">
                  {ch.action}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-cyanx-400/25 bg-gradient-to-br from-charcoal-900 to-[#0a1322] p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs text-slate-400 mb-2">
                <MapPin className="h-4 w-4 text-cyanx-400" />
                {siteConfig.contact.locationLabel}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                Ready to share full project requirements?
              </h2>
              <p className="mt-2 text-sm text-slate-400 max-w-xl">
                Use the structured multi-step enquiry form to upload sketches, specify components,
                select budget/timeline, and receive a reference ID immediately.
              </p>
            </div>
            <Link
              to="/start-project"
              className="btn-cyber shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(6,182,212,0.28)]"
            >
              Start a Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
