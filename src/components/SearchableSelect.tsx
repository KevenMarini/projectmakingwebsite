import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface SelectOption {
  id: number | string;
  label: string;
  sublabel?: string;
}

interface SearchableSelectProps {
  options: SelectOption[];
  value: string; // selected option id as string, or 'other' or ''
  onChange: (id: string, label: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  allowOther?: boolean;
  otherLabel?: string;
  emptyText?: string;
}

/**
 * Normalize text for forgiving real-world matching (strips punctuation & extra spaces).
 */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Build acronym from words (e.g. "Vellore Institute of Technology" -> "vit").
 */
function acronym(text: string): string {
  return normalize(text)
    .split(' ')
    .filter((w) => w && !['of', 'the', 'and', 'for', 'in', 'at'].includes(w))
    .map((w) => w[0])
    .join('');
}

/**
 * Compact Levenshtein edit distance for minor typo tolerance.
 */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 4;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[n];
}

/**
 * Fuzzy score: higher = better match, 0 = no match.
 * Supports:
 * - Exact / prefix / substring matches
 * - Out-of-order multi-word token matches
 * - Acronym/initials ("vit", "srm", "dps", "kv")
 * - Typo tolerance on individual words (e.g. "velore" -> "Vellore")
 */
function scoreMatch(queryRaw: string, option: SelectOption): number {
  const q = normalize(queryRaw);
  if (!q) return 1;
  const haystack = normalize(`${option.label} ${option.sublabel || ''}`);
  const labelNorm = normalize(option.label);

  if (labelNorm === q) return 1000;
  if (labelNorm.startsWith(q)) return 850;
  if (haystack.includes(q)) return 700;

  const qCompact = q.replace(/\s+/g, '');
  const acro = acronym(option.label);
  const fullAcro = normalize(option.label)
    .split(' ')
    .map((w) => w[0] || '')
    .join('');
  if (acro.startsWith(qCompact) || fullAcro.startsWith(qCompact)) return 620;

  const qTokens = q.split(' ').filter(Boolean);
  const hTokens = haystack.split(' ').filter(Boolean);

  let matchedScore = 0;
  for (const qt of qTokens) {
    if (hTokens.some((ht) => ht === qt)) {
      matchedScore += 140;
    } else if (hTokens.some((ht) => ht.startsWith(qt))) {
      matchedScore += 110;
    } else if (haystack.includes(qt)) {
      matchedScore += 80;
    } else if (qt.length >= 3 && hTokens.some((ht) => editDistance(qt, ht) <= (qt.length >= 6 ? 2 : 1))) {
      matchedScore += 65;
    } else {
      return 0;
    }
  }
  return matchedScore;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option...',
  searchPlaceholder = 'Type to search (name, short form, or area)...',
  allowOther = true,
  otherLabel = 'Other (Enter manually)',
  emptyText = 'No matching entries found.',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery('');
    }
  }, [open]);

  const selectedLabel = useMemo(() => {
    if (value === 'other') return otherLabel;
    const found = options.find((o) => String(o.id) === String(value));
    return found ? found.label : '';
  }, [options, value, otherLabel]);

  const filtered = useMemo(() => {
    return options
      .map((opt) => ({ opt, score: scoreMatch(query, opt) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.opt.label.localeCompare(b.opt.label))
      .map((x) => x.opt);
  }, [options, query]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 text-left text-sm transition-all ${
          open
            ? 'border-brand-500 ring-2 ring-brand-100'
            : 'border-slate-200 hover:border-brand-300'
        }`}
        aria-expanded={open}
      >
        <span className={selectedLabel ? 'text-navy-900 font-medium truncate' : 'text-slate-400 truncate'}>
          {selectedLabel || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute z-40 mt-2 w-full rounded-2xl border border-slate-200 bg-white shadow-soft-lg overflow-hidden">
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-navy-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-50">
            {filtered.map((opt) => {
              const isSelected = String(opt.id) === String(value);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChange(String(opt.id), opt.label);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left text-sm transition-colors ${
                    isSelected ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-navy-900 hover:bg-skywash-50'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block truncate">{opt.label}</span>
                    {opt.sublabel && (
                      <span className="block text-[11px] text-slate-500 truncate">{opt.sublabel}</span>
                    )}
                  </div>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-brand-600" />}
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="px-4 py-4 text-center text-xs text-slate-500">{emptyText}</div>
            )}

            {allowOther && (
              <button
                type="button"
                onClick={() => {
                  onChange('other', otherLabel);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm border-t border-slate-200 bg-skywash-50/70 hover:bg-brand-50 transition-colors ${
                  value === 'other' ? 'text-brand-700 font-bold' : 'text-brand-700 font-semibold'
                }`}
              >
                <span>{otherLabel}</span>
                {value === 'other' && <Check className="h-4 w-4 shrink-0 text-brand-600" />}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
