import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileUp,
  Loader2,
  MessageCircle,
  Phone,
  Search,
  Send,
  Trash2,
  Zap,
} from 'lucide-react';
import { apiUrl } from '../config/api';
import { SearchableSelect } from '../components/SearchableSelect';
import { SectionHeading } from '../components/SectionHeading';
import { SeoHead } from '../components/SeoHead';

const PROJECT_CATEGORIES = [
  'Electronics & Hardware',
  'Arduino / ESP32',
  'Embedded Systems',
  'IoT Development',
  'Robotics',
  'PCB Design',
  'Website Development',
  'Software / Web Applications',
  'Other / Custom Project',
];

const BUDGET_OPTIONS = [
  '₹500–₹1,000 (excl. materials)',
  '₹1,000–₹3,000',
  '₹3,000–₹5,000',
  '₹5,000–₹10,000',
  '₹10,000–₹25,000',
  '₹25,000+',
  'Not decided yet',
];

const TIMELINE_OPTIONS = [
  'Within a few days',
  '1–2 weeks',
  '2–4 weeks',
  '1–2 months',
  'Flexible',
];

const STEP_LABELS = [
  { num: 1, title: 'Category' },
  { num: 2, title: 'Details' },
  { num: 3, title: 'Requirements' },
  { num: 4, title: 'Budget & Time' },
  { num: 5, title: 'Contact' },
  { num: 6, title: 'Review' },
];

interface FormState {
  category: string;
  projectTitle: string;
  description: string;
  expectedOutcome: string;
  hasExistingAssets: string;
  projectType: string;
  scopeType: string;
  componentsNeeded: string;
  physicalDelivery: string;
  preferredTech: string;
  budgetRange: string;
  timeline: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  institutionKind: '' | 'school' | 'college' | 'other';
  institutionId: string;
  areaId: string;
  areaName: string;
}

interface SubmissionReceipt {
  referenceId: string;
  submittedAt: string;
  attachmentsSaved: number;
  emailStatus: {
    configured: boolean;
    adminAlert: string;
    customerAck: string;
  };
}

interface TrackedEnquiry {
  reference_id: string;
  category: string;
  project_title: string;
  status: string;
  budget_range: string;
  timeline: string;
  created_at: string;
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
  const cleaned = phone.trim().replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

function buildWhatsAppHref(phone: string, refId: string, projectTitle: string) {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  const text = `Hi ProjectJr! I just submitted my project enquiry (ID: ${refId}${projectTitle ? ` - ${projectTitle}` : ''}). Reaching out directly to confirm and speed up the review.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

const ACCEPTED_EXT =
  '.png,.jpg,.jpeg,.webp,.svg,.pdf,.zip,.txt,.ino,.c,.h,.cpp,.py,.json,.csv,.kicad_pcb,.kicad_sch,.gbr,.ger';

export const StartProjectPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = useMemo(() => {
    const raw = searchParams.get('category') || '';
    return PROJECT_CATEGORIES.includes(raw) ? raw : '';
  }, [searchParams]);

  const [step, setStep] = useState(initialCategory ? 2 : 1);
  const [direction, setDirection] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const [trackInput, setTrackInput] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [tracked, setTracked] = useState<TrackedEnquiry | null>(null);

  // Live catalog of Schools, Colleges, Areas & Direct Contacts managed by Main Admin
  const [catalogAreas, setCatalogAreas] = useState<{ id: number; name: string }[]>([]);
  const [catalogInstitutions, setCatalogInstitutions] = useState<
    { id: number; kind: 'school' | 'college'; name: string; area_id: number | null; area_name: string }[]
  >([]);
  const [directContacts, setDirectContacts] = useState<DirectContact[]>([]);
  const [customInstitution, setCustomInstitution] = useState('');
  const [customArea, setCustomArea] = useState('');

  useEffect(() => {
    fetch(apiUrl('/api/public/catalog'))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setCatalogAreas(d.areas || []);
          setCatalogInstitutions(d.institutions || []);
          setDirectContacts(d.contacts || []);
        }
      })
      .catch(() => {});
  }, []);

  const [form, setForm] = useState<FormState>({
    category: initialCategory,
    projectTitle: '',
    description: '',
    expectedOutcome: '',
    hasExistingAssets: 'no',
    projectType: '',
    scopeType: '',
    componentsNeeded: 'discuss',
    physicalDelivery: 'no',
    preferredTech: '',
    budgetRange: '',
    timeline: '',
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    institutionKind: '',
    institutionId: '',
    areaId: '',
    areaName: '',
  });

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files || []);
    if (!chosen.length) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next.files;
      return next;
    });
    const combined = [...files, ...chosen].slice(0, 5);
    const oversized = combined.find((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      setErrors((prev) => ({
        ...prev,
        files: `"${oversized.name}" exceeds the 10 MB per-file limit.`,
      }));
      return;
    }
    setFiles(combined);
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const validateStep = (targetStep: number): boolean => {
    const next: Record<string, string> = {};
    if (targetStep === 1 && !form.category) next.category = 'Please choose a project category.';
    if (targetStep === 2) {
      if (form.projectTitle.trim().length < 3) next.projectTitle = 'Enter a short project title (at least 3 characters).';
      if (form.description.trim().length < 15) next.description = 'Describe your idea in at least 15 characters.';
      if (form.expectedOutcome.trim().length < 5) next.expectedOutcome = 'Explain what the final product should do.';
    }
    if (targetStep === 3) {
      if (!form.projectType) next.projectType = 'Select hardware, digital, or hybrid.';
      if (!form.scopeType) next.scopeType = 'Select the development scope needed.';
    }
    if (targetStep === 4) {
      if (!form.budgetRange) next.budgetRange = 'Please choose a budget option.';
      if (!form.timeline) next.timeline = 'Please choose a preferred timeline.';
    }
    if (targetStep === 5) {
      if (form.fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Please enter a valid email address.';
      if (form.phone.trim().length < 7) next.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goToStep = (nextStep: number) => {
    setDirection(nextStep >= step ? 1 : -1);
    setStep(nextStep);
    window.scrollTo({ top: 110, behavior: 'smooth' });
  };

  const handleNext = () => {
    if (validateStep(step)) goToStep(Math.min(step + 1, 6));
  };

  const handleSubmit = async () => {
    setServerError('');
    for (let s = 1; s <= 5; s += 1) {
      if (!validateStep(s)) {
        goToStep(s);
        return;
      }
    }
    setSubmitting(true);
    try {
      const finalOrg =
        form.institutionKind === 'other'
          ? form.organization
          : form.institutionId === 'other'
            ? customInstitution
            : form.organization;
      const finalAreaName = form.areaId === 'other' ? customArea : form.areaName;

      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'organization') data.append('organization', finalOrg);
        else if (k === 'areaName') data.append('areaName', finalAreaName);
        else if (k === 'institutionId' && v === 'other') data.append('institutionId', '');
        else if (k === 'areaId' && v === 'other') data.append('areaId', '');
        else data.append(k, v);
      });
      files.forEach((file) => data.append('attachments', file));

      const res = await fetch(apiUrl('/api/enquiries'), { method: 'POST', body: data });
      const json = await res.json();
      if (!res.ok) {
        if (json?.fields) setErrors(json.fields);
        setServerError(json?.error || 'Could not submit enquiry. Please check your entries.');
        return;
      }
      setReceipt(json as SubmissionReceipt);
      // Fetch latest contact numbers so newly added Main Admin contacts appear immediately
      fetch(apiUrl('/api/public/catalog'))
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.contacts) setDirectContacts(d.contacts);
        })
        .catch(() => {});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setServerError('Could not reach the backend API server. Make sure npm run dev is running.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    setTracked(null);
    const cleaned = trackInput.trim().toUpperCase();
    if (!cleaned) {
      setTrackError('Enter a reference ID (e.g. PJ-2026-A1B2C).');
      return;
    }
    setTrackLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/enquiries/track/${encodeURIComponent(cleaned)}`));
      const json = await res.json();
      if (!res.ok) {
        setTrackError(json?.error || 'Enquiry not found.');
        return;
      }
      setTracked(json.enquiry as TrackedEnquiry);
    } catch {
      setTrackError('Unable to reach the tracking API right now.');
    } finally {
      setTrackLoading(false);
    }
  };

  const copyReference = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.referenceId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // ignore
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 transition-all';

  if (receipt) {
    return (
      <>
        <SeoHead title="Enquiry Received" description="Your ProjectJr enquiry has been saved." />
        <section className="bg-skywash-50 pt-32 pb-24 px-5 sm:px-6 lg:px-8 min-h-[85vh]">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 sm:p-11 shadow-soft-lg"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mb-6">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="tech-label text-brand-700 font-semibold mb-2">Enquiry Received</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-navy-900 mb-3">
              Awesome — we&apos;ve got your idea!
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Thanks, <strong className="text-navy-900">{form.fullName}</strong>. Your requirements
              have been securely stored and assigned the unique reference number below.
            </p>

            <div className="mt-7 rounded-2xl border border-brand-200 bg-brand-50 p-5 flex items-center justify-between gap-4">
              <div>
                <span className="tech-label text-[10px] text-brand-700 font-semibold block mb-1">
                  Reference Number
                </span>
                <span className="font-mono text-2xl sm:text-3xl font-bold text-brand-700 tracking-wide">
                  {receipt.referenceId}
                </span>
              </div>
              <button
                type="button"
                onClick={copyReference}
                className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-2 text-xs font-bold text-navy-900 hover:border-brand-400 transition-colors"
              >
                {copiedRef ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copiedRef ? 'Copied!' : 'Copy ID'}
              </button>
            </div>

            {directContacts.length > 0 && (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Zap className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-extrabold text-navy-900">
                      Want to Fast-Track Your Project?
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      Reach out directly with your Project ID (<span className="font-mono font-semibold text-navy-900">{receipt.referenceId}</span>) to confirm your submission and speed up the review.
                    </p>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {directContacts.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-white px-4 py-3"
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
                            href={buildWhatsAppHref(c.phone, receipt.referenceId, form.projectTitle)}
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

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <span className="text-slate-500 block mb-0.5">Attachments Saved</span>
                <span className="text-navy-900 font-mono font-semibold">{receipt.attachmentsSaved} file(s)</span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <span className="text-slate-500 block mb-0.5">Email Notification</span>
                <span className="text-navy-900 font-mono font-semibold">
                  {receipt.emailStatus.configured
                    ? `Admin: ${receipt.emailStatus.adminAlert} · Client: ${receipt.emailStatus.customerAck}`
                    : 'Logged (SMTP pending config)'}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={`/project-status?id=${encodeURIComponent(receipt.referenceId)}`}
                className="inline-flex items-center justify-center rounded-full bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700"
              >
                Track in Project Status Portal
              </Link>
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-full border-2 border-slate-200 px-5 py-3 text-sm font-bold text-navy-900 hover:border-brand-400"
              >
                Back to Homepage
              </Link>
            </div>
          </motion.div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Start Your Project"
        description="Submit your Arduino, ESP32, embedded firmware, PCB, or website requirements to ProjectJr."
      />

      <section className="relative bg-skywash-50 pt-32 pb-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-drafting-grid opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Start Your Project"
            title="Tell us what you need built."
            description="Whether it's a school model, college mini-project, or another custom idea — share your requirements below and we'll check feasibility, parts, and timeline."
          />
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1 text-xs font-semibold text-amber-900">
            Pricing starts as low as <strong>₹500*</strong> (excluding material &amp; component cost).
          </p>

          {/* Animated Stepper */}
          <div className="mt-9 mb-8">
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 no-scrollbar">
              {STEP_LABELS.map((item) => {
                const done = step > item.num;
                const active = step === item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => {
                      if (item.num < step) goToStep(item.num);
                    }}
                    className={`flex items-center gap-2 shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'text-brand-700 bg-white border border-brand-300 shadow-sm'
                        : done
                          ? 'text-navy-900 hover:text-brand-700 cursor-pointer'
                          : 'text-slate-400 cursor-default'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-colors ${
                        done
                          ? 'bg-brand-600 text-white'
                          : active
                            ? 'bg-brand-50 text-brand-700 border border-brand-500'
                            : 'bg-slate-200/70 text-slate-500'
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : item.num}
                    </span>
                    <span className="hidden sm:inline">{item.title}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-brand-100 overflow-hidden">
              <motion.div
                className="h-full bg-brand-600 rounded-full"
                animate={{ width: `${(step / 6) * 100}%` }}
                transition={{ type: 'spring', stiffness: 200, damping: 24 }}
              />
            </div>
          </div>

          {/* Sliding Form Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-soft-lg overflow-hidden">
            {serverError && (
              <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: direction * 36 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -36 }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              >
                {step === 1 && (
                  <div>
                    <p className="tech-label text-brand-700 font-semibold mb-1">Step 01 of 05</p>
                    <h2 className="font-display text-2xl font-extrabold text-navy-900 mb-2">
                      Select a project category
                    </h2>
                    <p className="text-sm text-slate-600 mb-6">
                      Pick the closest match — you can explain extra details in the next step.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {PROJECT_CATEGORIES.map((cat) => {
                        const selected = form.category === cat;
                        return (
                          <motion.button
                            key={cat}
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => updateField('category', cat)}
                            className={`text-left rounded-2xl border-2 px-4 py-4 text-sm font-bold transition-all ${
                              selected
                                ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm'
                                : 'border-slate-200 bg-white text-navy-900 hover:border-brand-300'
                            }`}
                          >
                            {cat}
                          </motion.button>
                        );
                      })}
                    </div>
                    {errors.category && <p className="mt-3 text-xs font-medium text-rose-600">{errors.category}</p>}
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <p className="tech-label text-brand-700 font-semibold mb-1">Step 02 of 05</p>
                      <h2 className="font-display text-2xl font-extrabold text-navy-900">
                        Project details & references
                      </h2>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Project title *
                      </label>
                      <input
                        type="text"
                        value={form.projectTitle}
                        onChange={(e) => updateField('projectTitle', e.target.value)}
                        placeholder="e.g. ESP32 Smart Plant Monitor with Web Dashboard"
                        className={inputClass}
                      />
                      {errors.projectTitle && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.projectTitle}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Describe your idea or requirements *
                      </label>
                      <textarea
                        rows={4}
                        value={form.description}
                        onChange={(e) => updateField('description', e.target.value)}
                        placeholder="Tell us what problem you are solving, features needed, or any constraints..."
                        className={inputClass}
                      />
                      {errors.description && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.description}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                        What should the final product do? *
                      </label>
                      <textarea
                        rows={3}
                        value={form.expectedOutcome}
                        onChange={(e) => updateField('expectedOutcome', e.target.value)}
                        placeholder="e.g. Read sensor values, trigger a relay automatically, and show status on mobile..."
                        className={inputClass}
                      />
                      {errors.expectedOutcome && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.expectedOutcome}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-2">
                        Do you have a circuit diagram, reference image, or existing prototype?
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                          { val: 'yes_diagram', label: 'Yes — diagram / files' },
                          { val: 'yes_prototype', label: 'Yes — existing prototype' },
                          { val: 'no', label: 'No — starting fresh' },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => updateField('hasExistingAssets', opt.val)}
                            className={`rounded-xl border-2 px-3.5 py-2.5 text-xs font-bold transition-colors ${
                              form.hasExistingAssets === opt.val
                                ? 'border-brand-600 bg-brand-50 text-brand-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Upload supporting files or images (optional · up to 5 files, 10 MB each)
                      </label>
                      <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-200 bg-skywash-50 px-6 py-7 cursor-pointer hover:border-brand-500 transition-colors">
                        <FileUp className="h-7 w-7 text-brand-600 mb-2" />
                        <span className="text-sm font-bold text-navy-900">Click to browse files</span>
                        <span className="text-xs text-slate-500 mt-1 text-center">
                          PNG, JPG, PDF, SVG, ZIP, KiCad, Gerber, INO, C/C++, Python, TXT
                        </span>
                        <input
                          type="file"
                          multiple
                          accept={ACCEPTED_EXT}
                          onChange={handleFilePick}
                          className="sr-only"
                        />
                      </label>
                      {errors.files && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.files}</p>}

                      {files.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {files.map((file, idx) => (
                            <li
                              key={`${file.name}-${idx}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                            >
                              <div className="truncate">
                                <span className="text-navy-900 font-semibold">{file.name}</span>
                                <span className="text-slate-500 ml-2">
                                  ({(file.size / 1024).toFixed(0)} KB)
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFile(idx)}
                                className="text-slate-400 hover:text-rose-600"
                                aria-label={`Remove ${file.name}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <p className="tech-label text-brand-700 font-semibold mb-1">Step 03 of 05</p>
                      <h2 className="font-display text-2xl font-extrabold text-navy-900">
                        Project requirements
                      </h2>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-2">
                        Is this a physical hardware project or a digital project? *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {['Physical Hardware', 'Digital / Software', 'Both (Hardware + Digital)'].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField('projectType', opt)}
                            className={`rounded-xl border-2 px-4 py-3 text-sm font-bold transition-colors ${
                              form.projectType === opt
                                ? 'border-brand-600 bg-brand-50 text-brand-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.projectType && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.projectType}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-2">
                        Do you need complete development or only a specific part? *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          'Complete end-to-end development',
                          'Only a specific part / module',
                          'Debugging or fixing an existing build',
                          'Not sure yet — need guidance',
                        ].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField('scopeType', opt)}
                            className={`text-left rounded-xl border-2 px-4 py-3 text-sm font-bold transition-colors ${
                              form.scopeType === opt
                                ? 'border-brand-600 bg-brand-50 text-brand-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.scopeType && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.scopeType}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-semibold text-navy-900 mb-2">
                          Do you need components supplied?
                        </label>
                        <select
                          value={form.componentsNeeded}
                          onChange={(e) => updateField('componentsNeeded', e.target.value)}
                          className={inputClass}
                        >
                          <option value="yes">Yes — please source components</option>
                          <option value="no">No — I already have components</option>
                          <option value="discuss">Let&apos;s discuss</option>
                          <option value="not_applicable">Not applicable (digital only)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-navy-900 mb-2">
                          Do you require physical delivery?
                        </label>
                        <select
                          value={form.physicalDelivery}
                          onChange={(e) => updateField('physicalDelivery', e.target.value)}
                          className={inputClass}
                        >
                          <option value="no">No / Digital delivery only</option>
                          <option value="yes">Yes — ship physical prototype</option>
                          <option value="pickup">Local pickup / to be discussed</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Preferred technologies or components (optional)
                      </label>
                      <input
                        type="text"
                        value={form.preferredTech}
                        onChange={(e) => updateField('preferredTech', e.target.value)}
                        placeholder="e.g. Arduino Uno, ESP32, DHT22, KiCad, React..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <p className="tech-label text-brand-700 font-semibold mb-1">Step 04 of 05</p>
                      <h2 className="font-display text-2xl font-extrabold text-navy-900">
                        Budget & timeline
                      </h2>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-2.5">
                        Estimated budget range *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {BUDGET_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField('budgetRange', opt)}
                            className={`rounded-xl border-2 px-4 py-3 text-sm font-bold transition-colors ${
                              form.budgetRange === opt
                                ? 'border-brand-600 bg-brand-50 text-brand-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.budgetRange && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.budgetRange}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-2.5">
                        Target timeline *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {TIMELINE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField('timeline', opt)}
                            className={`rounded-xl border-2 px-4 py-3 text-sm font-bold transition-colors ${
                              form.timeline === opt
                                ? 'border-brand-600 bg-brand-50 text-brand-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.timeline && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.timeline}</p>}
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-5">
                    <div>
                      <p className="tech-label text-brand-700 font-semibold mb-1">Step 05 of 05</p>
                      <h2 className="font-display text-2xl font-extrabold text-navy-900">
                        Contact information
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        Where should we send your acknowledgement and proposal?
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                          Full name *
                        </label>
                        <input
                          type="text"
                          value={form.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="Your name"
                          className={inputClass}
                        />
                        {errors.fullName && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.fullName}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                          Email address *
                        </label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="you@example.com"
                          className={inputClass}
                        />
                        {errors.email && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                          Phone number / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          placeholder="+91 98765 43210"
                          className={inputClass}
                        />
                        {errors.phone && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.phone}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                          Are you from a School or College?
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { val: 'school', label: 'School' },
                            { val: 'college', label: 'College' },
                            { val: 'other', label: 'Other' },
                          ].map((k) => (
                            <button
                              key={k.val}
                              type="button"
                              onClick={() => {
                                setForm((prev) => ({
                                  ...prev,
                                  institutionKind: k.val as 'school' | 'college' | 'other',
                                  institutionId: '',
                                  organization: '',
                                }));
                                setCustomInstitution('');
                              }}
                              className={`rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition-colors ${
                                form.institutionKind === k.val
                                  ? 'border-brand-600 bg-brand-50 text-brand-700'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                              }`}
                            >
                              {k.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Smart Fuzzy Searchable School / College Dropdown */}
                    {(form.institutionKind === 'school' || form.institutionKind === 'college') && (
                      <div>
                        <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                          Select your {form.institutionKind === 'school' ? 'School' : 'College'} (type to search)
                        </label>
                        <SearchableSelect
                          options={catalogInstitutions
                            .filter((inst) => inst.kind === form.institutionKind)
                            .map((inst) => ({
                              id: inst.id,
                              label: inst.name,
                              sublabel: inst.area_name || undefined,
                            }))}
                          value={form.institutionId}
                          onChange={(id, label) => {
                            if (id === 'other') {
                              setForm((prev) => ({ ...prev, institutionId: 'other', organization: '' }));
                            } else {
                              const found = catalogInstitutions.find((i) => String(i.id) === String(id));
                              setForm((prev) => ({
                                ...prev,
                                institutionId: id,
                                organization: label,
                                ...(found?.area_id && !prev.areaId
                                  ? { areaId: String(found.area_id), areaName: found.area_name || '' }
                                  : {}),
                              }));
                            }
                          }}
                          placeholder={`Search ${form.institutionKind === 'school' ? 'school' : 'college'} name...`}
                          searchPlaceholder="Type full name, short form, or area..."
                          otherLabel={`Other ${form.institutionKind === 'school' ? 'school' : 'college'} (Enter manually)`}
                        />

                        {form.institutionId === 'other' && (
                          <input
                            type="text"
                            value={customInstitution}
                            onChange={(e) => setCustomInstitution(e.target.value)}
                            placeholder={`Enter your ${form.institutionKind} name`}
                            className={`${inputClass} mt-2.5`}
                          />
                        )}
                      </div>
                    )}

                    {form.institutionKind === 'other' && (
                      <div>
                        <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                          Organisation / Group (optional)
                        </label>
                        <input
                          type="text"
                          value={form.organization}
                          onChange={(e) => updateField('organization', e.target.value)}
                          placeholder="Company, club, or personal"
                          className={inputClass}
                        />
                      </div>
                    )}

                    {/* Smart Fuzzy Searchable Area Dropdown */}
                    <div>
                      <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                        Your Area / Locality
                      </label>
                      <SearchableSelect
                        options={catalogAreas.map((a) => ({ id: a.id, label: a.name }))}
                        value={form.areaId}
                        onChange={(id, label) => {
                          if (id === 'other') {
                            setForm((prev) => ({ ...prev, areaId: 'other', areaName: '' }));
                          } else {
                            setForm((prev) => ({ ...prev, areaId: id, areaName: label }));
                          }
                        }}
                        placeholder="Select or search your area..."
                        searchPlaceholder="Type area name..."
                        otherLabel="Other area (Enter manually)"
                      />
                      {form.areaId === 'other' && (
                        <input
                          type="text"
                          value={customArea}
                          onChange={(e) => setCustomArea(e.target.value)}
                          placeholder="Enter your area / city"
                          className={`${inputClass} mt-2.5`}
                        />
                      )}
                    </div>
                  </div>
                )}

                {step === 6 && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-brand-700">
                      <ClipboardCheck className="h-5 w-5" />
                      <span className="tech-label font-semibold">Final Review</span>
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-navy-900">
                      Double-check your brief
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      {[
                        ['Category', form.category],
                        ['Project Title', form.projectTitle],
                        ['Project Type', form.projectType],
                        ['Scope', form.scopeType],
                        ['Budget Range', form.budgetRange],
                        ['Timeline', form.timeline],
                        ['Contact', `${form.fullName} · ${form.phone}`],
                        ['Email', form.email],
                        ['Organisation', form.organization || 'Not specified'],
                        ['Attachments', `${files.length} file(s)`],
                      ].map(([label, val]) => (
                        <div key={label} className="rounded-xl border border-slate-200 bg-skywash-50 px-4 py-3">
                          <span className="tech-label text-[10px] text-slate-500 block mb-0.5">{label}</span>
                          <span className="font-semibold text-navy-900 break-words">{val}</span>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm">
                      <span className="tech-label text-[10px] text-slate-500 block mb-1">Description</span>
                      <p className="text-slate-700 whitespace-pre-wrap leading-relaxed mb-2">{form.description}</p>
                      <p className="text-xs text-slate-600">
                        <strong className="text-navy-900">Goal:</strong> {form.expectedOutcome}
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => goToStep(Math.max(step - 1, 1))}
                disabled={step === 1 || submitting}
                className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < 6 ? (
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 transition-colors"
                >
                  {step === 5 ? 'Review Brief' : 'Next Step'}
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Project Enquiry
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </motion.button>
              )}
            </div>
          </div>

          {/* Public Status Tracker */}
          <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-7 shadow-soft">
            <h3 className="font-display text-lg font-bold text-navy-900 mb-1">
              Track an existing enquiry
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Enter your unique reference ID (e.g. <code className="font-mono text-brand-700">PJ-2026-A1B2C</code>) to check its status.
            </p>
            <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="PJ-2026-A1B2C"
                className={`${inputClass} sm:max-w-xs font-mono uppercase`}
              />
              <button
                type="submit"
                disabled={trackLoading}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-brand-200 bg-brand-50 px-6 py-3 text-sm font-bold text-brand-700 hover:bg-brand-100 disabled:opacity-50"
              >
                {trackLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                Track Status
              </button>
            </form>
            {trackError && <p className="mt-3 text-xs font-medium text-rose-600">{trackError}</p>}
            {tracked && (
              <div className="mt-4 rounded-2xl border border-brand-200 bg-skywash-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-bold text-brand-700">{tracked.reference_id}</span>
                  <p className="text-sm font-bold text-navy-900 mt-0.5">{tracked.project_title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {tracked.category} · {tracked.timeline}
                  </p>
                </div>
                <span className="self-start sm:self-center rounded-full bg-brand-600 px-3.5 py-1 text-xs font-mono font-semibold uppercase text-white">
                  {tracked.status.replace('_', ' ')}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
