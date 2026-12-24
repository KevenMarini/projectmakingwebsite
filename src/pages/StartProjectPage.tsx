import React, { useMemo, useState } from 'react';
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
  Search,
  Send,
  Trash2,
} from 'lucide-react';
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
  'Under ₹1,000',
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

const ACCEPTED_EXT =
  '.png,.jpg,.jpeg,.webp,.svg,.pdf,.zip,.txt,.ino,.c,.h,.cpp,.py,.json,.csv,.kicad_pcb,.kicad_sch,.gbr,.ger';

export const StartProjectPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = useMemo(() => {
    const raw = searchParams.get('category') || '';
    return PROJECT_CATEGORIES.includes(raw) ? raw : '';
  }, [searchParams]);

  const [step, setStep] = useState(initialCategory ? 2 : 1);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Reference tracker state
  const [trackInput, setTrackInput] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [tracked, setTracked] = useState<TrackedEnquiry | null>(null);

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
    if (targetStep === 1 && !form.category) {
      next.category = 'Please choose a project category to continue.';
    }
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

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(s + 1, 6));
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    setServerError('');
    for (let s = 1; s <= 5; s += 1) {
      if (!validateStep(s)) {
        setStep(s);
        return;
      }
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      files.forEach((file) => data.append('attachments', file));

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        body: data,
      });
      const json = await res.json();

      if (!res.ok) {
        if (json?.fields) setErrors(json.fields);
        setServerError(json?.error || 'Could not submit enquiry. Please check your entries and try again.');
        return;
      }

      setReceipt(json as SubmissionReceipt);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setServerError(
        'Could not reach the NEXLAB backend API. Make sure the API server is running (npm run dev) and try again.'
      );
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
      setTrackError('Enter a reference ID (e.g. NX-2026-A1B2C).');
      return;
    }
    setTrackLoading(true);
    try {
      const res = await fetch(`/api/enquiries/track/${encodeURIComponent(cleaned)}`);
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
      // clipboard unavailable
    }
  };

  if (receipt) {
    return (
      <>
        <SeoHead title="Enquiry Received" description="Your NEXLAB project enquiry has been securely recorded." />
        <section className="pt-32 pb-24 px-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl rounded-3xl border border-cyanx-400/35 bg-charcoal-900/85 backdrop-blur-md p-7 sm:p-10 shadow-[0_0_60px_rgba(6,182,212,0.12)]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyanx-400/40 bg-cyanx-500/15 text-cyanx-300 mb-6">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <p className="tech-label text-cyanx-400 mb-2">Submission Logged</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Your project requirements have been received.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Thank you, <strong className="text-white">{form.fullName}</strong>. Your enquiry has been
              saved to our studio database and will be reviewed for technical feasibility, timeline,
              and scope. Save the reference number below to track your status anytime.
            </p>

            {/* Reference ID Box */}
            <div className="mt-7 rounded-2xl border border-cyanx-400/35 bg-obsidian p-5 flex items-center justify-between gap-4">
              <div>
                <span className="tech-label text-[10px] text-slate-400 block mb-1">
                  Unique Reference Number
                </span>
                <span className="font-mono text-2xl sm:text-3xl font-semibold text-cyanx-300 tracking-wide">
                  {receipt.referenceId}
                </span>
              </div>
              <button
                type="button"
                onClick={copyReference}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-cyanx-400/50 hover:text-cyanx-200 transition-colors"
              >
                {copiedRef ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                {copiedRef ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-obsidian/60 p-3.5">
                <span className="text-slate-500 block mb-0.5">Attachments Saved</span>
                <span className="text-slate-200 font-mono">{receipt.attachmentsSaved} file(s)</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-obsidian/60 p-3.5">
                <span className="text-slate-500 block mb-0.5">Email Notification</span>
                <span className="text-slate-200 font-mono">
                  {receipt.emailStatus.configured
                    ? `Admin: ${receipt.emailStatus.adminAlert} · Client: ${receipt.emailStatus.customerAck}`
                    : 'Logged (SMTP pending config)'}
                </span>
              </div>
            </div>

            {!receipt.emailStatus.configured && (
              <p className="mt-4 text-xs text-amber-200/80 bg-amber-500/[0.06] border border-amber-400/20 rounded-xl px-4 py-2.5">
                Note: Your enquiry is safely stored in SQLite. Configure SMTP variables in <code className="font-mono">.env</code> to enable automated admin alert and customer acknowledgement emails.
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-6 py-3 text-sm font-semibold text-white"
              >
                Back to Homepage
              </Link>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setFiles([]);
                  setStep(1);
                }}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-slate-200 hover:border-cyanx-400/40"
              >
                Submit Another Project
              </button>
            </div>
          </div>
        </section>
      </>
    );
  }

  const inputClass =
    'w-full rounded-xl border border-white/10 bg-obsidian/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyanx-400/60 focus:outline-none focus:ring-1 focus:ring-cyanx-400/40 transition-colors';

  return (
    <>
      <SeoHead
        title="Start a Project"
        description="Submit your hardware prototype, Arduino/ESP32, embedded firmware, PCB, or web application requirements to NEXLAB."
      />

      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-animated opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Start a Project"
            title="Tell us what you want to build."
            description="Complete the 5-step engineering brief below. Your submission is validated, securely stored with file attachments, and assigned a unique reference ID."
          />

          {/* Stepper Bar */}
          <div className="mt-9 mb-8">
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
              {STEP_LABELS.map((item) => {
                const done = step > item.num;
                const active = step === item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => {
                      if (item.num < step) setStep(item.num);
                    }}
                    className={`flex items-center gap-2 shrink-0 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                      active
                        ? 'text-cyanx-300 bg-cyanx-500/10 border border-cyanx-400/30'
                        : done
                          ? 'text-slate-200 hover:text-cyanx-300 cursor-pointer'
                          : 'text-slate-500 cursor-default'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] border ${
                        done
                          ? 'border-cyanx-400 bg-cyanx-400/20 text-cyanx-300'
                          : active
                            ? 'border-cyanx-400 text-cyanx-300'
                            : 'border-white/15 text-slate-500'
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : item.num}
                    </span>
                    <span className="hidden sm:inline font-medium">{item.title}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 h-1 w-full rounded-full bg-charcoal-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-electric-500 to-cyanx-400 transition-all duration-300"
                style={{ width: `${(step / 6) * 100}%` }}
              />
            </div>
          </div>

          {/* Form Card */}
          <div className="rounded-3xl border border-white/10 bg-charcoal-900/80 backdrop-blur-md p-6 sm:p-9 shadow-2xl">
            {serverError && (
              <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{serverError}</span>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2 }}
              >
                {/* STEP 1 — CATEGORY */}
                {step === 1 && (
                  <div>
                    <p className="tech-label text-cyanx-400 mb-1">Step 01 of 05</p>
                    <h2 className="font-display text-2xl font-semibold text-white mb-2">
                      Select a project category
                    </h2>
                    <p className="text-sm text-slate-400 mb-6">
                      Choose the primary area that best matches your idea.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {PROJECT_CATEGORIES.map((cat) => {
                        const selected = form.category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => updateField('category', cat)}
                            className={`text-left rounded-xl border px-4 py-4 text-sm font-medium transition-all ${
                              selected
                                ? 'border-cyanx-400 bg-cyanx-500/15 text-cyanx-200 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                                : 'border-white/10 bg-obsidian/70 text-slate-200 hover:border-cyanx-400/35'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                    {errors.category && <p className="mt-3 text-xs text-rose-400">{errors.category}</p>}
                  </div>
                )}

                {/* STEP 2 — DETAILS & FILE UPLOADS */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <p className="tech-label text-cyanx-400 mb-1">Step 02 of 05</p>
                      <h2 className="font-display text-2xl font-semibold text-white">
                        Project details & references
                      </h2>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-1.5">
                        Project title *
                      </label>
                      <input
                        type="text"
                        value={form.projectTitle}
                        onChange={(e) => updateField('projectTitle', e.target.value)}
                        placeholder="e.g. ESP32 Smart Greenhouse Monitor with Web Dashboard"
                        className={inputClass}
                      />
                      {errors.projectTitle && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.projectTitle}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-1.5">
                        Describe your idea or requirements *
                      </label>
                      <textarea
                        rows={4}
                        value={form.description}
                        onChange={(e) => updateField('description', e.target.value)}
                        placeholder="Share what problem you are solving, key features, constraints, or anything important..."
                        className={inputClass}
                      />
                      {errors.description && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.description}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-1.5">
                        What should the final product do? *
                      </label>
                      <textarea
                        rows={3}
                        value={form.expectedOutcome}
                        onChange={(e) => updateField('expectedOutcome', e.target.value)}
                        placeholder="e.g. Measure soil moisture, switch a pump automatically, and display live readings on mobile..."
                        className={inputClass}
                      />
                      {errors.expectedOutcome && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.expectedOutcome}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-2">
                        Do you have a circuit diagram, reference image, or existing prototype?
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                          { val: 'yes_diagram', label: 'Yes — diagram / files' },
                          { val: 'yes_prototype', label: 'Yes — existing prototype' },
                          { val: 'no', label: 'No — starting from scratch' },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => updateField('hasExistingAssets', opt.val)}
                            className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                              form.hasExistingAssets === opt.val
                                ? 'border-cyanx-400 bg-cyanx-500/15 text-cyanx-200'
                                : 'border-white/10 bg-obsidian/70 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Secure File Upload */}
                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-1.5">
                        Upload supporting files or images (optional · up to 5 files, 10 MB each)
                      </label>
                      <label className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-obsidian/60 px-6 py-7 cursor-pointer hover:border-cyanx-400/50 transition-colors">
                        <FileUp className="h-7 w-7 text-cyanx-400 mb-2" />
                        <span className="text-sm text-slate-200 font-medium">
                          Click to browse files
                        </span>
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
                      {errors.files && <p className="mt-1.5 text-xs text-rose-400">{errors.files}</p>}

                      {files.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {files.map((file, idx) => (
                            <li
                              key={`${file.name}-${idx}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-obsidian/80 px-3.5 py-2.5 text-xs"
                            >
                              <div className="truncate">
                                <span className="text-slate-200 font-medium">{file.name}</span>
                                <span className="text-slate-500 ml-2">
                                  ({(file.size / 1024).toFixed(0)} KB)
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFile(idx)}
                                className="text-slate-400 hover:text-rose-400"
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

                {/* STEP 3 — REQUIREMENTS */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <p className="tech-label text-cyanx-400 mb-1">Step 03 of 05</p>
                      <h2 className="font-display text-2xl font-semibold text-white">
                        Project requirements
                      </h2>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-2">
                        Is this a physical hardware project or a digital project? *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                          'Physical Hardware',
                          'Digital / Software',
                          'Both (Hardware + Digital)',
                        ].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField('projectType', opt)}
                            className={`rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                              form.projectType === opt
                                ? 'border-cyanx-400 bg-cyanx-500/15 text-cyanx-200'
                                : 'border-white/10 bg-obsidian/70 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.projectType && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.projectType}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-2">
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
                            className={`text-left rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                              form.scopeType === opt
                                ? 'border-cyanx-400 bg-cyanx-500/15 text-cyanx-200'
                                : 'border-white/10 bg-obsidian/70 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.scopeType && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.scopeType}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-2">
                          Do you need components supplied?
                        </label>
                        <select
                          value={form.componentsNeeded}
                          onChange={(e) => updateField('componentsNeeded', e.target.value)}
                          className={inputClass}
                        >
                          <option value="yes">Yes — please source components</option>
                          <option value="no">No — I already have components</option>
                          <option value="discuss">Let's discuss</option>
                          <option value="not_applicable">Not applicable (digital only)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-2">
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
                      <label className="block text-sm font-medium text-slate-200 mb-1.5">
                        Preferred technologies or components (optional)
                      </label>
                      <input
                        type="text"
                        value={form.preferredTech}
                        onChange={(e) => updateField('preferredTech', e.target.value)}
                        placeholder="e.g. ESP32, BME280, KiCad, React, Supabase..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {/* STEP 4 — BUDGET & TIMELINE */}
                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <p className="tech-label text-cyanx-400 mb-1">Step 04 of 05</p>
                      <h2 className="font-display text-2xl font-semibold text-white">
                        Budget & timeline
                      </h2>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-2.5">
                        Estimated budget range *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {BUDGET_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField('budgetRange', opt)}
                            className={`rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                              form.budgetRange === opt
                                ? 'border-cyanx-400 bg-cyanx-500/15 text-cyanx-200'
                                : 'border-white/10 bg-obsidian/70 text-slate-200 hover:border-white/25'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.budgetRange && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.budgetRange}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-2.5">
                        Target timeline *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {TIMELINE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField('timeline', opt)}
                            className={`rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                              form.timeline === opt
                                ? 'border-cyanx-400 bg-cyanx-500/15 text-cyanx-200'
                                : 'border-white/10 bg-obsidian/70 text-slate-200 hover:border-white/25'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.timeline && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.timeline}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 5 — CONTACT INFO */}
                {step === 5 && (
                  <div className="space-y-5">
                    <div>
                      <p className="tech-label text-cyanx-400 mb-1">Step 05 of 05</p>
                      <h2 className="font-display text-2xl font-semibold text-white">
                        Contact information
                      </h2>
                      <p className="text-sm text-slate-400 mt-1">
                        Where should we send your proposal and acknowledgement?
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-1.5">
                          Full name *
                        </label>
                        <input
                          type="text"
                          value={form.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="Your name"
                          className={inputClass}
                        />
                        {errors.fullName && (
                          <p className="mt-1.5 text-xs text-rose-400">{errors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-1.5">
                          Email address *
                        </label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="you@example.com"
                          className={inputClass}
                        />
                        {errors.email && (
                          <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-1.5">
                          Phone number / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          placeholder="+91 98765 43210"
                          className={inputClass}
                        />
                        {errors.phone && (
                          <p className="mt-1.5 text-xs text-rose-400">{errors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-1.5">
                          Organisation or institution (optional)
                        </label>
                        <input
                          type="text"
                          value={form.organization}
                          onChange={(e) => updateField('organization', e.target.value)}
                          placeholder="College, startup, lab, or company"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 6 — FINAL REVIEW */}
                {step === 6 && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2.5 text-cyanx-400">
                      <ClipboardCheck className="h-5 w-5" />
                      <span className="tech-label">Final Review</span>
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-white">
                      Confirm your project brief
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                      {[
                        ['Category', form.category],
                        ['Project Title', form.projectTitle],
                        ['Project Type', form.projectType],
                        ['Development Scope', form.scopeType],
                        ['Budget Range', form.budgetRange],
                        ['Timeline', form.timeline],
                        ['Contact', `${form.fullName} · ${form.phone}`],
                        ['Email', form.email],
                        ['Organisation', form.organization || 'Not specified'],
                        ['Attachments', `${files.length} file(s) attached`],
                      ].map(([label, val]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-white/10 bg-obsidian/70 px-4 py-3"
                        >
                          <span className="tech-label text-[10px] text-slate-500 block mb-1">
                            {label}
                          </span>
                          <span className="text-slate-100 break-words">{val}</span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-white/10 bg-obsidian/70 px-4 py-3.5 text-sm">
                      <span className="tech-label text-[10px] text-slate-500 block mb-1">
                        Description & Expected Outcome
                      </span>
                      <p className="text-slate-200 whitespace-pre-wrap leading-relaxed mb-2">
                        {form.description}
                      </p>
                      <p className="text-slate-400 text-xs">
                        <strong className="text-slate-300">Goal:</strong> {form.expectedOutcome}
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(s - 1, 1))}
                disabled={step === 1 || submitting}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-300 hover:border-white/30 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < 6 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-cyber inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-6 py-2.5 text-sm font-semibold text-white"
                >
                  {step === 5 ? 'Review Brief' : 'Next Step'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn-cyber inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 px-7 py-3 text-sm font-semibold text-white disabled:opacity-60"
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
                </button>
              )}
            </div>
          </div>

          {/* Enquiry Status Tracker */}
          <div className="mt-12 rounded-2xl border border-white/10 bg-charcoal-900/60 p-6 sm:p-7">
            <h3 className="font-display text-lg font-semibold text-white mb-1.5">
              Already submitted an enquiry?
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mb-4">
              Enter your unique reference ID to check its current review status.
            </p>
            <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="e.g. NX-2026-A1B2C"
                className={`${inputClass} sm:max-w-xs font-mono uppercase`}
              />
              <button
                type="submit"
                disabled={trackLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyanx-400/35 bg-cyanx-500/10 px-5 py-3 text-sm font-medium text-cyanx-200 hover:bg-cyanx-500/20 disabled:opacity-50"
              >
                {trackLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                Track Status
              </button>
            </form>
            {trackError && <p className="mt-3 text-xs text-rose-400">{trackError}</p>}
            {tracked && (
              <div className="mt-4 rounded-xl border border-cyanx-400/25 bg-obsidian/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs text-cyanx-300">{tracked.reference_id}</span>
                  <p className="text-sm font-medium text-white mt-0.5">{tracked.project_title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tracked.category} · {tracked.timeline}
                  </p>
                </div>
                <span className="self-start sm:self-center rounded-full border border-cyanx-400/40 bg-cyanx-500/15 px-3 py-1 text-xs font-mono uppercase text-cyanx-200">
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
