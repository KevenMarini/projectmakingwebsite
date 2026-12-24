import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { siteConfig } from '../config/site';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-obsidian/80 backdrop-blur-xl border-b border-white/10 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Emblem */}
        <Link to="/" className="group flex items-center gap-3 focus:outline-none">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyanx-400/35 bg-charcoal-900/90 transition-colors group-hover:border-cyanx-400">
            <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
              <path d="M8 24V8l16 16V8" fill="none" stroke="#22d3ee" strokeWidth="2.6" strokeLinecap="square" />
              <circle cx="8" cy="8" r="2.2" fill="#3b82f6" />
              <circle cx="24" cy="24" r="2.2" fill="#22d3ee" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-bold tracking-[0.22em] text-white">
              {siteConfig.brandName}
            </span>
            <span className="font-mono text-[9px] tracking-[0.18em] text-cyanx-400/80 mt-0.5 uppercase">
              ENG // DIGITAL
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {siteConfig.navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-cyanx-300 bg-cyanx-500/10'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* CTA & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            to="/start-project"
            className="hidden sm:inline-flex btn-cyber items-center gap-2 rounded-lg bg-gradient-to-r from-electric-600 to-cyanx-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(6,182,212,0.22)] transition hover:shadow-[0_0_32px_rgba(34,211,238,0.36)]"
          >
            Start a Project
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-charcoal-900/80 text-slate-200 hover:border-cyanx-400/40"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden overflow-hidden border-t border-white/10 bg-obsidian/95 backdrop-blur-xl"
            aria-label="Mobile navigation"
          >
            <div className="px-5 py-5 flex flex-col gap-1.5">
              {siteConfig.navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-cyanx-300 bg-cyanx-500/10 border border-cyanx-500/20'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/start-project"
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-electric-600 to-cyanx-500 px-4 py-3 text-sm font-semibold text-white"
              >
                Start a Project
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
