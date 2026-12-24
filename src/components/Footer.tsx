import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, Linkedin, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../config/site';

export const Footer: React.FC = () => {
  return (
    <footer className="relative border-t border-white/10 bg-charcoal-950/90">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyanx-400/35 bg-charcoal-900">
                <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
                  <path d="M8 24V8l16 16V8" fill="none" stroke="#22d3ee" strokeWidth="2.6" strokeLinecap="square" />
                </svg>
              </div>
              <span className="font-display text-lg font-bold tracking-[0.22em] text-white">
                {siteConfig.brandName}
              </span>
            </Link>
            <p className="text-sm font-medium text-cyanx-300/90 mb-2">{siteConfig.tagline}</p>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              {siteConfig.description}
            </p>
            <div className="mt-5 flex items-center gap-2.5 text-xs font-mono text-slate-400">
              <span className="h-2 w-2 rounded-full bg-cyanx-400 animate-pulse-slow" />
              {siteConfig.statusText}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="tech-label text-slate-400 mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.navLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-slate-300 hover:text-cyanx-300 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/start-project" className="inline-flex items-center gap-1 text-cyanx-300 hover:text-cyanx-200">
                  Start a Project <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Channels */}
          <div>
            <h3 className="tech-label text-slate-400 mb-4">Connect</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-cyanx-300 transition-colors"
                >
                  <Mail className="h-4 w-4 text-cyanx-400" />
                  {siteConfig.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-cyanx-300 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-cyanx-400" />
                  WhatsApp Chat
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-cyanx-300 transition-colors"
                >
                  <Linkedin className="h-4 w-4 text-cyanx-400" />
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-cyanx-300 transition-colors"
                >
                  <Instagram className="h-4 w-4 text-cyanx-400" />
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {siteConfig.brandName}. Independent Engineering & Digital Development Studio.
          </p>
          <div className="flex items-center gap-5">
            <span>Temporary brand identity</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-cyanx-300 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Studio Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
