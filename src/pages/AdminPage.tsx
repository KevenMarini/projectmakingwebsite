import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

interface AttachmentRecord {
  id: number;
  original_name: string;
  mime_type: string;
  size_bytes: number;
}

interface EmailLogRecord {
  id: number;
  recipient: string;
  email_type: string;
  subject: string;
  status: string;
  error_message: string;
  created_at: string;
}

interface EnquiryRecord {
  id: number;
  reference_id: string;
  category: string;
  project_title: string;
  description: string;
  expected_outcome: string;
  has_existing_assets: string;
  project_type: string;
  scope_type: string;
  components_needed: string;
  physical_delivery: string;
  preferred_tech: string;
  budget_range: string;
  timeline: string;
  full_name: string;
  email: string;
  phone: string;
  organization: string;
  status: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
  attachments: AttachmentRecord[];
  emailLogs: EmailLogRecord[];
}

const STATUS_OPTIONS = ['new', 'reviewing', 'quoted', 'in_progress', 'completed', 'archived'];

export const AdminPage: React.FC = () => {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefault, setUsingDefault] = useState(false);
  const [mailerConfigured, setMailerConfigured] = useState(false);

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({ total: 0 });
  const [filterStatus, setFilterStatus] = useState('');
  const [loadingList, setLoadingList] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/session', { credentials: 'include' });
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setUsingDefault(Boolean(data.usingDefaultPassword));
      setMailerConfigured(Boolean(data.mailerConfigured));
    } catch {
      setAuthenticated(false);
    } finally {
      setChecking(false);
    }
  }, []);

  const fetchEnquiries = useCallback(async (status = filterStatus) => {
    setLoadingList(true);
    try {
      const q = status ? `?status=${encodeURIComponent(status)}` : '';
      const res = await fetch(`/api/admin/enquiries${q}`, { credentials: 'include' });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      setEnquiries(data.enquiries || []);
      setCounts(data.counts || { total: 0 });
      setMailerConfigured(Boolean(data.mailerConfigured));
    } finally {
      setLoadingList(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (authenticated) {
      fetchEnquiries(filterStatus);
    }
  }, [authenticated, filterStatus, fetchEnquiries]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error || 'Login failed.');
        return;
      }
      setAuthenticated(true);
      setUsingDefault(Boolean(data.usingDefaultPassword));
      setPassword('');
    } catch {
      setLoginError('Unable to reach backend API server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    setAuthenticated(false);
    setEnquiries([]);
    setSelectedId(null);
  };

  const updateEnquiry = async (id: number, patch: { status?: string; adminNotes?: string }) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        await fetchEnquiries(filterStatus);
      }
    } finally {
      setSavingId(null);
    }
  };

  const deleteEnquiry = async (id: number) => {
    if (!window.confirm('Delete this enquiry and its stored attachments permanently?')) return;
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      if (selectedId === id) setSelectedId(null);
      await fetchEnquiries(filterStatus);
    }
  };

  const selected = enquiries.find((e) => e.id === selectedId) || enquiries[0] || null;

  useEffect(() => {
    if (selected) setNoteDraft(selected.admin_notes || '');
  }, [selected]);

  if (checking) {
    return (
      <section className="pt-40 pb-24 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-cyanx-400" />
      </section>
    );
  }

  if (!authenticated) {
    return (
      <>
        <SeoHead title="Studio Admin Login" description="NEXLAB private enquiry portal." />
        <section className="pt-36 pb-24 px-5">
          <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-charcoal-900/85 p-8 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyanx-400/30 bg-cyanx-500/10 text-cyanx-300 mb-5">
              <Lock className="h-5 w-5" />
            </div>
            <p className="tech-label text-[10px] text-cyanx-400 mb-1">Private Studio Portal</p>
            <h1 className="font-display text-2xl font-bold text-white mb-2">Admin Sign In</h1>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Protected by server-side HMAC session cookies. Set <code className="font-mono">ADMIN_USERNAME</code> and <code className="font-mono">ADMIN_PASSWORD</code> in your server <code className="font-mono">.env</code> file before deploying.
            </p>

            {usingDefault && (
              <div className="mb-5 rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-amber-200/90">
                Local dev default active: username <code className="font-mono">admin</code> / password <code className="font-mono">nexlab-dev-admin</code>. Override in <code className="font-mono">.env</code> for production.
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-obsidian px-4 py-2.5 text-sm text-white focus:border-cyanx-400/60 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-obsidian px-4 py-2.5 text-sm text-white focus:border-cyanx-400/60 focus:outline-none"
                  required
                />
              </div>
              {loginError && <p className="text-xs text-rose-400">{loginError}</p>}
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-xl bg-gradient-to-r from-electric-600 to-cyanx-500 py-3 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In to Portal
              </button>
            </form>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead title="Studio Admin Dashboard" description="Manage NEXLAB enquiries and attachments." />
      <section className="pt-28 pb-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 tech-label text-cyanx-400 mb-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                Studio Admin Portal
              </div>
              <h1 className="font-display text-3xl font-bold text-white">Enquiry Management</h1>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchEnquiries(filterStatus)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-cyanx-400/40"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal-900 px-4 py-2 text-xs font-medium text-slate-300 hover:border-rose-400/40 hover:text-rose-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* System Health Row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            {[
              ['Total', counts.total || 0],
              ['New', counts.new || 0],
              ['Reviewing', counts.reviewing || 0],
              ['In Progress', counts.in_progress || 0],
              ['SMTP Mailer', mailerConfigured ? 'ACTIVE' : 'LOG ONLY'],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-xl border border-white/10 bg-charcoal-900/70 p-4">
                <p className="tech-label text-[10px] text-slate-500">{label}</p>
                <p className="font-display text-2xl font-semibold text-white mt-1">{val}</p>
              </div>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              type="button"
              onClick={() => setFilterStatus('')}
              className={`rounded-lg px-3 py-1.5 text-xs font-mono border ${
                filterStatus === ''
                  ? 'border-cyanx-400/50 bg-cyanx-500/15 text-cyanx-200'
                  : 'border-white/10 bg-charcoal-900 text-slate-400'
              }`}
            >
              all
            </button>
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilterStatus(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-mono border ${
                  filterStatus === s
                    ? 'border-cyanx-400/50 bg-cyanx-500/15 text-cyanx-200'
                    : 'border-white/10 bg-charcoal-900 text-slate-400'
                }`}
              >
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Main Split View */}
          {enquiries.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-charcoal-900/60 p-12 text-center text-slate-400">
              No enquiries found yet. Submit a test enquiry on the Start a Project page to inspect it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* List */}
              <div className="lg:col-span-4 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
                {enquiries.map((item) => {
                  const isActive = selected?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left rounded-xl border p-4 transition-colors ${
                        isActive
                          ? 'border-cyanx-400/50 bg-cyanx-500/10'
                          : 'border-white/10 bg-charcoal-900/70 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[11px] text-cyanx-300">{item.reference_id}</span>
                        <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                          {item.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white truncate">{item.project_title}</p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {item.full_name} · {item.category}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Detail Panel */}
              {selected && (
                <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-charcoal-900/75 p-6 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <span className="font-mono text-xs text-cyanx-300">{selected.reference_id}</span>
                      <h2 className="font-display text-2xl font-semibold text-white mt-1">
                        {selected.project_title}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Submitted {new Date(selected.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={selected.status}
                        disabled={savingId === selected.id}
                        onChange={(e) => updateEnquiry(selected.id, { status: e.target.value })}
                        className="rounded-lg border border-cyanx-400/30 bg-obsidian px-3 py-2 text-xs font-mono text-cyanx-200 focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s.replace('_', ' ').toUpperCase()}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteEnquiry(selected.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:border-rose-400/40 hover:text-rose-400"
                        title="Delete enquiry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                      ['Client', selected.full_name],
                      ['Email', selected.email],
                      ['Phone / WhatsApp', selected.phone],
                      ['Organization', selected.organization || '—'],
                      ['Category', selected.category],
                      ['Project Type', selected.project_type],
                      ['Scope', selected.scope_type],
                      ['Budget / Timeline', `${selected.budget_range} · ${selected.timeline}`],
                      ['Components / Delivery', `${selected.components_needed} / ${selected.physical_delivery}`],
                      ['Preferred Tech', selected.preferred_tech || '—'],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-lg bg-obsidian/70 border border-white/5 px-3.5 py-2.5">
                        <span className="text-slate-500 block">{k}</span>
                        <span className="text-slate-200 break-words">{v}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="tech-label text-[10px] text-slate-400 mb-1">Description</p>
                      <p className="text-slate-200 whitespace-pre-wrap leading-relaxed bg-obsidian/60 border border-white/5 rounded-xl p-4">
                        {selected.description}
                      </p>
                    </div>
                    <div>
                      <p className="tech-label text-[10px] text-slate-400 mb-1">Expected Outcome</p>
                      <p className="text-slate-300 bg-obsidian/60 border border-white/5 rounded-xl p-4">
                        {selected.expected_outcome}
                      </p>
                    </div>
                  </div>

                  {/* Attachments */}
                  <div>
                    <p className="tech-label text-[10px] text-slate-400 mb-2">
                      Attachments ({selected.attachments.length})
                    </p>
                    {selected.attachments.length === 0 ? (
                      <p className="text-xs text-slate-500">No files uploaded.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {selected.attachments.map((att) => (
                          <a
                            key={att.id}
                            href={`/api/admin/files/${att.id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-cyanx-400/25 bg-obsidian px-3 py-2 text-xs text-cyanx-200 hover:border-cyanx-400"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>{att.original_name}</span>
                            <span className="text-slate-500">
                              ({(att.size_bytes / 1024).toFixed(0)} KB)
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Email Logs */}
                  <div>
                    <p className="tech-label text-[10px] text-slate-400 mb-2 flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" />
                      Email Notification Log ({selected.emailLogs.length})
                    </p>
                    <div className="space-y-1.5">
                      {selected.emailLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-obsidian/60 border border-white/5 px-3 py-2 text-xs"
                        >
                          <span className="text-slate-300">
                            <strong className="font-mono text-slate-400">{log.email_type}</strong> →{' '}
                            {log.recipient}
                          </span>
                          <span className="font-mono text-[10px] uppercase text-cyanx-300">
                            {log.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Admin Notes */}
                  <div>
                    <p className="tech-label text-[10px] text-slate-400 mb-2">Internal Notes</p>
                    <textarea
                      rows={3}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Add scoping notes, component cost estimate, or follow-up details..."
                      className="w-full rounded-xl border border-white/10 bg-obsidian px-4 py-3 text-sm text-white focus:border-cyanx-400/50 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={savingId === selected.id}
                      onClick={() => updateEnquiry(selected.id, { adminNotes: noteDraft })}
                      className="mt-2.5 rounded-lg bg-cyanx-500/20 border border-cyanx-400/40 px-4 py-2 text-xs font-medium text-cyanx-200 hover:bg-cyanx-500/30 disabled:opacity-50"
                    >
                      {savingId === selected.id ? 'Saving...' : 'Save Notes'}
                    </button>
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
