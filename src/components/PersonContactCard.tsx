import React from 'react';
import { Clock, Mail, MessageCircle, Phone, ShieldCheck, UserCheck } from 'lucide-react';

export interface PublicPersonContact {
  name: string;
  email: string;
  phone: string;
  free_hours: string;
}

function buildTelHref(phone: string) {
  return `tel:${phone.trim().replace(/[^\d+]/g, '')}`;
}

function buildWhatsAppHref(phone: string, refId?: string, projectTitle?: string) {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  const text = refId
    ? `Hi! Reaching out regarding my ProjectJr project (ID: ${refId}${projectTitle ? ` - ${projectTitle}` : ''}).`
    : 'Hi! Reaching out regarding my ProjectJr project.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

interface PersonContactCardProps {
  title: string;
  subtitle?: string;
  person: PublicPersonContact;
  variant?: 'incharge' | 'manager';
  referenceId?: string;
  projectTitle?: string;
}

export const PersonContactCard: React.FC<PersonContactCardProps> = ({
  title,
  subtitle,
  person,
  variant = 'incharge',
  referenceId,
  projectTitle,
}) => {
  const isManager = variant === 'manager';
  const shellClass = isManager
    ? 'border-indigo-200 bg-indigo-50/60'
    : 'border-emerald-200 bg-emerald-50/60';
  const iconClass = isManager
    ? 'bg-indigo-100 text-indigo-700'
    : 'bg-emerald-100 text-emerald-700';
  const Icon = isManager ? ShieldCheck : UserCheck;

  return (
    <div className={`print:hidden rounded-2xl border p-5 ${shellClass}`}>
      <div className="flex items-start gap-3 mb-4">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-base font-extrabold text-navy-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{subtitle}</p>}
        </div>
      </div>

      <div className="rounded-xl border border-white/80 bg-white p-4 space-y-2.5 text-sm shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">Name:</span>
          <span className="font-bold text-navy-900">{person.name || '—'}</span>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-2">
          <span className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
            <Mail className="h-3.5 w-3.5 text-slate-400" />
            Mail ID:
          </span>
          {person.email ? (
            <a
              href={`mailto:${person.email}`}
              className="font-medium text-brand-700 hover:underline break-all text-right"
            >
              {person.email}
            </a>
          ) : (
            <span className="text-xs text-slate-400">Not provided</span>
          )}
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-2">
          <span className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            Phone No:
          </span>
          {person.phone ? (
            <a
              href={buildTelHref(person.phone)}
              className="font-mono text-xs font-bold text-navy-900 hover:text-brand-700"
            >
              {person.phone}
            </a>
          ) : (
            <span className="text-xs text-slate-400">Not provided</span>
          )}
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-2">
          <span className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            Available hours for discussing:
          </span>
          <span className="font-semibold text-navy-900 text-xs text-right">
            {person.free_hours || 'To be updated'}
          </span>
        </div>

        {(person.phone || person.email) && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
            {person.phone && (
              <>
                <a
                  href={buildTelHref(person.phone)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-navy-900 hover:border-brand-400 hover:text-brand-700 transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call
                </a>
                <a
                  href={buildWhatsAppHref(person.phone, referenceId, projectTitle)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </>
            )}
            {person.email && (
              <a
                href={`mailto:${person.email}${referenceId ? `?subject=${encodeURIComponent(`ProjectJr Enquiry ${referenceId}`)}` : ''}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-brand-400 hover:text-brand-700 transition-colors"
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
