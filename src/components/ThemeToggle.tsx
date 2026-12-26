import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const THEME_KEY = 'pj_theme';

export function useTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', dark ? '#090d16' : '#2563eb');
  }, [dark]);

  return { dark, toggle: () => setDark((d) => !d) };
}

interface ThemeToggleProps {
  dark: boolean;
  onToggle: () => void;
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ dark, onToggle, compact = false }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    title={dark ? 'Switch to light (white) theme' : 'Switch to dark (black) theme'}
    className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white text-navy-900 hover:border-brand-400 hover:bg-brand-50 transition-colors ${
      compact ? 'h-9 w-9' : 'px-3 py-2 text-xs font-bold'
    }`}
  >
    {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-navy-800" />}
    {!compact && <span>{dark ? 'Light' : 'Dark'}</span>}
  </button>
);
