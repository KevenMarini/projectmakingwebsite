import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, Linkedin, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../config/site';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="relative border-t border-slate-200 bg-skywash-50">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="group inline-block mb-4">
              <BrandLogo />
            </Link>
            <p className="text-sm font-bold text-brand-700 mb-2">{siteConfig.tagline}</p>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              {siteConfig.description}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white border border-brand-200/80 px-3.5 py-1.5 text-xs font-medium text-brand-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {siteConfig.statusText}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="tech-label text-slate-500 mb-4 font-semibold">Explore</h3>
            <ul className="space-y-2.5 text-sm font-medium">
              {siteConfig.navLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="link-underline inline-block text-slate-700 hover:text-brand-700 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/start-project"
                  className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700"
                >
                  Start Your Project <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Channels */}
          <div>
            <h3 className="tech-label text-slate-500 mb-4 font-semibold">Connect</h3>
            <ul className="space-y-2.5 text-sm text-slate-700">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-brand-700 transition-colors font-medium"
                >
                  <Mail className="h-4 w-4 text-brand-600" />
                  {siteConfig.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-brand-700 transition-colors font-medium"
                >
                  <MessageCircle className="h-4 w-4 text-brand-600" />
                  WhatsApp Chat
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-brand-700 transition-colors font-medium"
                >
                  <Linkedin className="h-4 w-4 text-brand-600" />
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-brand-700 transition-colors font-medium"
                >
                  <Instagram className="h-4 w-4 text-brand-600" />
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {siteConfig.brandName}. Creative Hardware & Digital Engineering Studio.
          </p>
          <div className="flex items-center gap-5">
            <span>Ideas. Projects. Built.</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-brand-700 transition-colors"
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
