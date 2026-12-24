import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Loader2,
  MessageCircle,
  Phone,
  Printer,
  Receipt,
  Search,
  Zap,
} from 'lucide-react';
import { apiUrl } from '../config/api';
import { formatINR, getStageMeta, PROJECT_STAGES } from '../config/stages';
import { SectionHeading } from '../components/SectionHeading';
import { SeoHead } from '../components/SeoHead';

interface PublicEnquiry {
  reference_id: string;
  category: string;
  project_title: string;
  project_type: string;
  status: string;
  progress_percent: number;
  estimated_delivery: string;
  public_summary: string;
  assigned_admin_name?: string;
  budget_range: string;
  timeline: string;
  created_at: string;
  updated_at: string;
}

interface PublicUpdate {
  id: number;
  stage: string;
  title: string;
  message: string;
  author_name: string;
  created_at: string;
}

interface PublicBill {
  invoice_number: string;
  items: { label: string; amount: number }[];
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  payment_status: 'unpaid' | 'partial' | 'paid';
  payment_note: string;
  due_date: string;
  updated_at: string;
}

interface DirectContact {
  id: number;
  label: string;
  phone: string;
  note?: string;
  whatsapp_enabled: boolean;
}

function buildTelHref(phone: string) {
  return `tel:${phone.trim().replace(/[^\d+]/g, '')}`;
}

function buildWhatsAppHref(phone: string, refId?: string, projectTitle?: string) {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  const text = refId
    ? `Hi ProjectJr! Checking in on my project (ID: ${refId}${projectTitle ? ` - ${projectTitle}` : ''}).`
    : 'Hi ProjectJr! Reaching out regarding my project enquiry.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export const ProjectStatusPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = (searchParams.get('id') || '').toUpperCase();

  const [input, setInput] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [enquiry, setEnquiry] = useState<PublicEnquiry | null>(null);
  const [updates, setUpdates] = useState<PublicUpdate[]>([]);
  const [bill, setBill] = useState<PublicBill | null>(null);
  const [directContacts, setDirectContacts] = useState<DirectContact[]>([]);

  useEffect(() => {
    fetch(apiUrl('/api/public/catalog'))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.contacts) setDirectContacts(d.contacts);
      })
      .catch(() => {});
  }, []);

  const lookup = async (rawId: string) => {
    const cleaned = rawId.trim().toUpperCase();
    setError('');
    if (!cleaned) {
      setError('Please enter your Project ID (e.g. PJ-2026-A1B2C).');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/enquiries/track/${encodeURIComponent(cleaned)}`));
      const data = await res.json();
      if (!res.ok) {
        setEnquiry(null);
        setUpdates([]);
        setBill(null);
        setError(data?.error || 'Project not found.');
        return;
      }
      setEnquiry(data.enquiry);
      setUpdates(data.updates || []);
      setBill(data.bill || null);
      setSearchParams({ id: cleaned }, { replace: true });
    } catch {
      setError('Unable to reach the ProjectJr backend server right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      lookup(initialId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup(input);
  };

  const currentStageMeta = enquiry ? getStageMeta(enquiry.status) : null;
  const activeStepIdx = enquiry
    ? PROJECT_STAGES.findIndex((s) => s.key === enquiry.status)
    : -1;

  const paymentBadge = (status: string) => {
    if (status === 'paid') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'partial') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  const latestAlert = updates.find(
    (u) => u.title === 'Project Accepted' || u.title === 'Project Transferred'
  );

  return (
    <>
      <SeoHead
        title="Project Status Portal"
        description="Track your ProjectJr build stage, progress updates, estimated delivery, and bill summary using your unique Project ID."
      />

      <section className="relative bg-skywash-50 pt-32 pb-24 min-h-[88vh] overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-drafting-grid opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Project Status Portal"
            title="Track your build live."
            description="Enter the Project ID you received when submitting your enquiry to check approval, making progress, updates, and billing."
            align="center"
          />

          {/* Search Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-9 mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-3 sm:p-4 shadow-soft-lg flex flex-col sm:flex-row gap-3 print:hidden"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value.toUpperCase())}
                placeholder="Enter Project ID (e.g. PJ-2026-A1B2C)"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 py-3.5 text-sm font-mono font-semibold text-navy-900 placeholder:font-sans placeholder:font-normal placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100 uppercase"
              />
            </div>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.95 }}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 disabled:opacity-60 transition-colors shrink-0"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Check Status
              {!loading && <ArrowRight className="h-4 w-4" />}
            </motion.button>
          </form>

          {error && (
            <div className="mt-6 mx-auto max-w-2xl flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Results */}
          {enquiry && currentStageMeta && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mt-10 space-y-6"
            >
              {/* Live Acceptance / Transfer Notification Pop-up Banner */}
              {latestAlert && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className={`rounded-2xl border-2 px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-soft ${
                    latestAlert.title === 'Project Transferred'
                      ? 'bg-sky-50 border-sky-300 text-sky-950'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                      <Check className="h-5 w-5 text-emerald-600" />
                    </span>
                    <div>
                      <p className="text-xs font-mono font-bold uppercase tracking-wider opacity-80">
                        {latestAlert.title}
                      </p>
                      <p className="text-sm font-bold">{latestAlert.message}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono opacity-70">
                    {new Date(latestAlert.created_at).toLocaleString()}
                  </span>
                </motion.div>
              )}

              {/* Main Status Summary Card */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft-lg">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-2">
                      <span className="font-mono text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 px-3 py-1 rounded-full">
                        {enquiry.reference_id}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {enquiry.category}
                      </span>
                      {enquiry.assigned_admin_name && (
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Builder: {enquiry.assigned_admin_name}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900">
                      {enquiry.project_title}
                    </h2>
                    {enquiry.public_summary && (
                      <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
                        {enquiry.public_summary}
                      </p>
                    )}
                  </div>

                  <span
                    className={`rounded-full border px-4 py-1.5 text-xs font-mono font-bold uppercase ${currentStageMeta.badgeClass}`}
                  >
                    {currentStageMeta.label}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-slate-600">Overall Build Progress</span>
                    <span className="font-mono font-bold text-brand-700">
                      {enquiry.progress_percent}%
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${enquiry.progress_percent}%` }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full rounded-full ${
                        enquiry.status === 'rejected'
                          ? 'bg-rose-500'
                          : enquiry.status === 'delivered'
                            ? 'bg-emerald-500'
                            : 'bg-brand-600'
                      }`}
                    />
                  </div>
                </div>

                {/* 7-Stage Visual Stepper */}
                {enquiry.status !== 'rejected' && (
                  <div className="mt-8 overflow-x-auto pb-2 no-scrollbar">
                    <div className="min-w-[640px] grid grid-cols-7 gap-2">
                      {PROJECT_STAGES.map((stage, idx) => {
                        const completed = activeStepIdx > idx || enquiry.status === 'delivered';
                        const current = activeStepIdx === idx && enquiry.status !== 'delivered';
                        return (
                          <div key={stage.key} className="flex flex-col items-center text-center">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-mono font-bold transition-colors ${
                                completed
                                  ? 'border-brand-600 bg-brand-600 text-white'
                                  : current
                                    ? 'border-brand-600 bg-brand-50 text-brand-700 ring-4 ring-brand-100'
                                    : 'border-slate-200 bg-white text-slate-400'
                              }`}
                            >
                              {completed ? <Check className="h-4 w-4" /> : idx + 1}
                            </div>
                            <span
                              className={`mt-2 text-[11px] font-semibold leading-tight ${
                                completed || current ? 'text-navy-900' : 'text-slate-400'
                              }`}
                            >
                              {stage.shortLabel}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Meta row */}
                <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-2xl bg-skywash-50 border border-slate-100 px-4 py-3 flex items-center gap-3">
                    <Clock className="h-4 w-4 text-brand-600 shrink-0" />
                    <div>
                      <span className="text-slate-500 block">Requested Timeline</span>
                      <span className="font-bold text-navy-900">{enquiry.timeline}</span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-skywash-50 border border-slate-100 px-4 py-3 flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-brand-600 shrink-0" />
                    <div>
                      <span className="text-slate-500 block">Estimated Delivery</span>
                      <span className="font-bold text-navy-900">
                        {enquiry.estimated_delivery || 'To be confirmed'}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-skywash-50 border border-slate-100 px-4 py-3 flex items-center gap-3">
                    <Clock className="h-4 w-4 text-brand-600 shrink-0" />
                    <div>
                      <span className="text-slate-500 block">Last Updated</span>
                      <span className="font-bold text-navy-900">
                        {new Date(enquiry.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lower Split: Progress Updates + Bill Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Updates Timeline */}
                <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft">
                  <h3 className="font-display text-xl font-bold text-navy-900 mb-5">
                    Progress Updates
                  </h3>
                  {updates.length === 0 ? (
                    <p className="text-sm text-slate-500">No milestone updates posted yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {updates.map((upd) => {
                        const st = getStageMeta(upd.stage);
                        return (
                          <div
                            key={upd.id}
                            className="relative pl-6 border-l-2 border-brand-200 pb-1"
                          >
                            <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-brand-600 border-2 border-white" />
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold ${st.badgeClass}`}
                              >
                                {st.shortLabel}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {new Date(upd.created_at).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-navy-900">{upd.title}</p>
                            <p className="text-sm text-slate-600 leading-relaxed mt-0.5">
                              {upd.message}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Bill & Payment Summary */}
                <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <h3 className="font-display text-xl font-bold text-navy-900 flex items-center gap-2">
                        <Receipt className="h-5 w-5 text-brand-600" />
                        Bill & Payment
                      </h3>
                      {bill && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${paymentBadge(
                            bill.payment_status
                          )}`}
                        >
                          {bill.payment_status}
                        </span>
                      )}
                    </div>

                    {!bill ? (
                      <div className="rounded-2xl bg-skywash-50 border border-slate-100 p-5 text-sm text-slate-600">
                        Your estimate / bill hasn&apos;t been generated yet. Once your project is
                        reviewed and approved, the itemized bill will appear right here.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                          <span>{bill.invoice_number}</span>
                          {bill.due_date && <span>Due: {bill.due_date}</span>}
                        </div>

                        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/70 px-4">
                          {bill.items.map((item, idx) => (
                            <div
                              key={`${item.label}-${idx}`}
                              className="py-2.5 flex items-center justify-between text-sm gap-3"
                            >
                              <span className="text-slate-700">{item.label}</span>
                              <span className="font-mono font-semibold text-navy-900 shrink-0">
                                {formatINR(item.amount)}
                              </span>
                            </div>
                          ))}
                          {bill.discount_amount > 0 && (
                            <div className="py-2.5 flex items-center justify-between text-sm text-emerald-700">
                              <span>Discount</span>
                              <span className="font-mono font-semibold">
                                -{formatINR(bill.discount_amount)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1.5 text-sm pt-1">
                          <div className="flex items-center justify-between font-bold text-navy-900">
                            <span>Total Bill</span>
                            <span className="font-mono text-lg">{formatINR(bill.total_amount)}</span>
                          </div>
                          <div className="flex items-center justify-between text-emerald-700">
                            <span>Amount Paid</span>
                            <span className="font-mono font-semibold">{formatINR(bill.amount_paid)}</span>
                          </div>
                          <div className="flex items-center justify-between text-rose-700 border-t border-slate-200 pt-2 font-bold">
                            <span>Balance Due</span>
                            <span className="font-mono">{formatINR(bill.balance_due)}</span>
                          </div>
                        </div>

                        {bill.payment_note && (
                          <div className="rounded-xl bg-brand-50 border border-brand-100 p-3 text-xs text-brand-900">
                            <strong>Note:</strong> {bill.payment_note}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {bill && (
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="mt-6 print:hidden inline-flex items-center justify-center gap-2 rounded-full border-2 border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-navy-900 hover:border-brand-400 hover:text-brand-700 transition-colors"
                    >
                      <Printer className="h-4 w-4" />
                      Print / Save Receipt
                    </button>
                  )}
                </div>
              </div>

              {directContacts.length > 0 && (
                <div className="print:hidden rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-7 shadow-soft">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <Zap className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-extrabold text-navy-900">
                        Need an Update or Want to Fast-Track?
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                        Reach out directly with your Project ID (<span className="font-mono font-semibold text-navy-900">{enquiry.reference_id}</span>) to confirm details or speed up your build.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {directContacts.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-white px-4 py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-navy-900 truncate">{c.label}</p>
                          <p className="font-mono text-xs font-semibold text-brand-700">{c.phone}</p>
                          {c.note && <p className="text-[11px] text-slate-500 mt-0.5">{c.note}</p>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={buildTelHref(c.phone)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-navy-900 hover:border-brand-400 hover:text-brand-700 transition-colors"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            Call
                          </a>
                          {c.whatsapp_enabled && (
                            <a
                              href={buildWhatsAppHref(c.phone, enquiry.reference_id, enquiry.project_title)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WhatsApp
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {!enquiry && !error && !loading && (
            <div className="mt-10 mx-auto max-w-2xl space-y-5">
              <div className="rounded-3xl border border-dashed border-brand-200 bg-white/80 p-8 text-center">
                <p className="text-sm text-slate-600">
                  Don&apos;t have a Project ID yet?{' '}
                  <Link to="/start-project" className="font-bold text-brand-600 hover:underline">
                    Start Your Project
                  </Link>{' '}
                  to receive one immediately.
                </p>
              </div>
              {directContacts.length > 0 && (
                <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-soft">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <Zap className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-extrabold text-navy-900">
                        Need Direct Help?
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        Contact our coordinators directly for quick updates or to fast-track your project review.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {directContacts.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-white px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-navy-900 truncate">{c.label}</p>
                          <p className="font-mono text-xs font-semibold text-brand-700">{c.phone}</p>
                          {c.note && <p className="text-[11px] text-slate-500 mt-0.5">{c.note}</p>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={buildTelHref(c.phone)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-navy-900 hover:border-brand-400 hover:text-brand-700 transition-colors"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            Call
                          </a>
                          {c.whatsapp_enabled && (
                            <a
                              href={buildWhatsAppHref(c.phone)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WhatsApp
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
