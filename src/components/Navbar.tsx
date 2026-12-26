import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { siteConfig } from '../config/site';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle, useTheme } from './ThemeToggle';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { dark, toggle: toggleTheme } = useTheme();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 print:hidden ${
        scrolled || mobileOpen
          ? 'bg-white/92 backdrop-blur-lg border-b border-slate-200/80 shadow-[0_6px_28px_-14px_rgba(15,23,42,0.12)] py-3'
          : 'bg-white/65 backdrop-blur-sm py-4'
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link to="/" className="group focus:outline-none">
          <BrandLogo />
        </Link>

        {/* Desktop Nav with animated active pill */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {siteConfig.navLinks.map((item) => {
            const active =
              item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={`relative px-3.5 py-2 rounded-full text-sm font-semibold transition-colors ${
                  active ? 'text-brand-700' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pj-nav-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-brand-50 border border-brand-200/80"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Primary CTA + Theme Toggle + Mobile Toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle dark={dark} onToggle={toggleTheme} compact />
          <motion.div
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94, y: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          >
            <Link
              to="/start-project"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-blue-glow hover:bg-brand-700 transition-colors"
            >
              Start Your Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-900 hover:border-brand-300 hover:bg-brand-50 transition-colors"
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
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="lg:hidden overflow-hidden border-t border-slate-200/80 bg-white"
            aria-label="Mobile navigation"
          >
            <div className="px-5 py-5 flex flex-col gap-1.5">
              {siteConfig.navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'text-brand-700 bg-brand-50 border border-brand-200/70'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-navy-900'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-3 flex items-center gap-2.5">
                <Link
                  to="/start-project"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-blue-glow"
                >
                  Start Your Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <ThemeToggle dark={dark} onToggle={toggleTheme} />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
