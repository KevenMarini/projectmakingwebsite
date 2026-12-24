import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Download,
  ExternalLink,
  FolderKanban,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiUrl } from '../config/api';
import { ALL_STAGES, formatINR, getStageMeta } from '../config/stages';
import { SeoHead } from '../components/SeoHead';

interface AdminUser {
  id: number;
  username: string;
  displayName?: string;
  display_name?: string;
  role: 'main' | 'admin';
  is_active?: number;
  created_by?: string;
  created_at?: string;
  last_login_at?: string;
}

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
  status: string;
}

interface ProjectUpdateRecord {
  id: number;
  stage: string;
  title: string;
  message: string;
  author_name: string;
  created_at: string;
}

interface BillItem {
  label: string;
  amount: number;
}

interface ProjectBillRecord {
  id?: number;
  invoice_number: string;
  items: BillItem[];
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  payment_status: 'unpaid' | 'partial' | 'paid';
  payment_note: string;
  due_date: string;
  updated_at?: string;
  reference_id?: string;
  project_title?: string;
  client_name?: string;
  project_status?: string;
}

interface EnquiryRecord {
  id: number;
  reference_id: string;
  category: string;
  project_title: string;
  description: string;
  expected_outcome: string;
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
  progress_percent: number;
  estimated_delivery: string;
  public_summary: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
  attachments: AttachmentRecord[];
  emailLogs: EmailLogRecord[];
  updates: ProjectUpdateRecord[];
  bill: ProjectBillRecord | null;
}

interface ActivityLog {
  id: number;
  actor_username: string;
  actor_role: string;
  action: string;
  target: string;
  details: string;
  created_at: string;
}

type AdminTab = 'projects' | 'billing' | 'admins' | 'activity';

export const AdminPage: React.FC = () => {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [mailerConfigured, setMailerConfigured] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('projects');
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({ total: 0 });
  const [filterStatus, setFilterStatus] = useState('');
  const [loadingList, setLoadingList] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Project edit state
  const [statusDraft, setStatusDraft] = useState('submitted');
  const [progressDraft, setProgressDraft] = useState(5);
  const [estDeliveryDraft, setEstDeliveryDraft] = useState('');
  const [publicSummaryDraft, setPublicSummaryDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [savingProject, setSavingProject] = useState(false);
  const [toast, setToast] = useState('');

  // Public update post state
  const [updTitle, setUpdTitle] = useState('');
  const [updMsg, setUpdMsg] = useState('');
  const [postingUpd, setPostingUpd] = useState(false);

  // Bill editor state
  const [billItems, setBillItems] = useState<BillItem[]>([{ label: '', amount: 0 }]);
  const [billDiscount, setBillDiscount] = useState(0);
  const [billPaid, setBillPaid] = useState(0);
  const [billPayStatus, setBillPayStatus] = useState<'unpaid' | 'partial' | 'paid'>('unpaid');
  const [billDue, setBillDue] = useState('');
  const [billNote, setBillNote] = useState('');
  const [savingBill, setSavingBill] = useState(false);

  // Billing overview tab
  const [allBills, setAllBills] = useState<ProjectBillRecord[]>([]);
  const [billTotals, setBillTotals] = useState({ billed: 0, collected: 0, pending: 0 });

  // Main admin: manage admins tab
  const [adminList, setAdminList] = useState<AdminUser[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [adminFormError, setAdminFormError] = useState('');
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  // Activity log tab
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const isMainAdmin = currentUser?.role === 'main';

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  };

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/admin/session'), { credentials: 'include' });
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setCurrentUser(data.user || null);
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
      const res = await fetch(apiUrl(`/api/admin/enquiries${q}`), { credentials: 'include' });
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

  const fetchBilling = useCallback(async () => {
    const res = await fetch(apiUrl('/api/admin/billing'), { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      setAllBills(data.bills || []);
      setBillTotals(data.totals || { billed: 0, collected: 0, pending: 0 });
    }
  }, []);

  const fetchAdmins = useCallback(async () => {
    const res = await fetch(apiUrl('/api/admin/users'), { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      setAdminList(data.admins || []);
    }
  }, []);

  const fetchActivity = useCallback(async () => {
    const res = await fetch(apiUrl('/api/admin/activity'), { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      setActivityLogs(data.logs || []);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (!authenticated) return;
    fetchEnquiries(filterStatus);
  }, [authenticated, filterStatus, fetchEnquiries]);

  useEffect(() => {
    if (!authenticated) return;
    if (tab === 'billing') fetchBilling();
    if (tab === 'admins' && isMainAdmin) fetchAdmins();
    if (tab === 'activity') fetchActivity();
  }, [authenticated, tab, isMainAdmin, fetchBilling, fetchAdmins, fetchActivity]);

  const selected = enquiries.find((e) => e.id === selectedId) || enquiries[0] || null;

  useEffect(() => {
    if (!selected) return;
    setStatusDraft(selected.status);
    setProgressDraft(selected.progress_percent ?? 5);
    setEstDeliveryDraft(selected.estimated_delivery || '');
    setPublicSummaryDraft(selected.public_summary || '');
    setNoteDraft(selected.admin_notes || '');
    if (selected.bill) {
      setBillItems(selected.bill.items.length > 0 ? selected.bill.items : [{ label: '', amount: 0 }]);
      setBillDiscount(selected.bill.discount_amount || 0);
      setBillPaid(selected.bill.amount_paid || 0);
      setBillPayStatus(selected.bill.payment_status || 'unpaid');
      setBillDue(selected.bill.due_date || '');
      setBillNote(selected.bill.payment_note || '');
    } else {
      setBillItems([
        { label: 'Components & Materials', amount: 0 },
        { label: 'Build, Coding & Testing', amount: 0 },
      ]);
      setBillDiscount(0);
      setBillPaid(0);
      setBillPayStatus('unpaid');
      setBillDue('');
      setBillNote('');
    }
  }, [selected]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch(apiUrl('/api/admin/login'), {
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
      setCurrentUser(data.user);
      setPassword('');
    } catch {
      setLoginError('Unable to reach backend API server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch(apiUrl('/api/admin/logout'), { method: 'POST', credentials: 'include' });
    setAuthenticated(false);
    setCurrentUser(null);
    setEnquiries([]);
    setSelectedId(null);
    setTab('projects');
  };

  const handleSaveProject = async () => {
    if (!selected) return;
    setSavingProject(true);
    try {
      const res = await fetch(apiUrl(`/api/admin/enquiries/${selected.id}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          status: statusDraft,
          progressPercent: progressDraft,
          estimatedDelivery: estDeliveryDraft,
          publicSummary: publicSummaryDraft,
          adminNotes: noteDraft,
        }),
      });
      if (res.ok) {
        await fetchEnquiries(filterStatus);
        notify('Project status & details saved.');
      }
    } finally {
      setSavingProject(false);
    }
  };

  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !updTitle.trim() || !updMsg.trim()) return;
    setPostingUpd(true);
    try {
      const res = await fetch(apiUrl(`/api/admin/enquiries/${selected.id}/updates`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          stage: statusDraft,
          title: updTitle,
          message: updMsg,
        }),
      });
      if (res.ok) {
        setUpdTitle('');
        setUpdMsg('');
        await fetchEnquiries(filterStatus);
        notify('Public update posted to Project Status.');
      }
    } finally {
      setPostingUpd(false);
    }
  };

  const handleDeleteUpdate = async (updateId: number) => {
    if (!selected) return;
    await fetch(apiUrl(`/api/admin/enquiries/${selected.id}/updates/${updateId}`), {
      method: 'DELETE',
      credentials: 'include',
    });
    await fetchEnquiries(filterStatus);
  };

  const handleSaveBill = async () => {
    if (!selected) return;
    setSavingBill(true);
    try {
      const res = await fetch(apiUrl(`/api/admin/enquiries/${selected.id}/bill`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          items: billItems.filter((i) => i.label.trim().length > 0),
          discountAmount: billDiscount,
          amountPaid: billPaid,
          paymentStatus: billPayStatus,
          dueDate: billDue,
          paymentNote: billNote,
        }),
      });
      if (res.ok) {
        await fetchEnquiries(filterStatus);
        notify('Bill & payment status updated.');
      }
    } finally {
      setSavingBill(false);
    }
  };

  const handleDeleteEnquiry = async (id: number) => {
    if (!window.confirm('Delete this project enquiry, bill, and attachments permanently?')) return;
    const res = await fetch(apiUrl(`/api/admin/enquiries/${id}`), {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      if (selectedId === id) setSelectedId(null);
      await fetchEnquiries(filterStatus);
      notify('Project deleted.');
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminFormError('');
    setCreatingAdmin(true);
    try {
      const res = await fetch(apiUrl('/api/admin/users'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: newUsername,
          displayName: newDisplayName,
          password: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminFormError(data?.error || 'Could not create admin.');
        return;
      }
      setNewUsername('');
      setNewDisplayName('');
      setNewPassword('');
      await fetchAdmins();
      notify('New admin account created.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleToggleAdmin = async (adm: AdminUser) => {
    const res = await fetch(apiUrl(`/api/admin/users/${adm.id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ isActive: !adm.is_active }),
    });
    if (res.ok) {
      await fetchAdmins();
      notify(adm.is_active ? 'Admin disabled.' : 'Admin re-enabled.');
    }
  };

  const handleResetPassword = async (adm: AdminUser) => {
    const next = window.prompt(`Enter a new password (min 8 chars) for @${adm.username}:`);
    if (!next) return;
    if (next.length < 8) {
      alert('Password must be at least 8 characters.');
      return;
    }
    const res = await fetch(apiUrl(`/api/admin/users/${adm.id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ newPassword: next }),
    });
    if (res.ok) notify(`Password reset for @${adm.username}.`);
  };

  const handleDeleteAdmin = async (adm: AdminUser) => {
    if (!window.confirm(`Permanently delete admin account @${adm.username}?`)) return;
    const res = await fetch(apiUrl(`/api/admin/users/${adm.id}`), {
      method: 'DELETE',
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data?.error || 'Could not delete admin.');
      return;
    }
    await fetchAdmins();
    notify(`Deleted @${adm.username}.`);
  };

  const billSubtotal = billItems.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const billTotal = Math.max(0, billSubtotal - (Number(billDiscount) || 0));
  const billBalance = Math.max(0, billTotal - (Number(billPaid) || 0));

  const fieldCls =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100';

  if (checking) {
    return (
      <section className="bg-skywash-50 pt-40 pb-24 flex justify-center min-h-[75vh]">
        <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      </section>
    );
  }

  if (!authenticated) {
    return (
      <>
        <SeoHead title="Restricted Access" description="Private admin authentication portal." />
        <section className="bg-skywash-50 pt-36 pb-24 px-5 min-h-[88vh]">
          <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-soft-lg">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 mb-5">
              <Lock className="h-5 w-5" />
            </div>
            <p className="tech-label text-[10px] font-semibold text-brand-700 mb-1">
              Restricted Console
            </p>
            <h1 className="font-display text-2xl font-extrabold text-navy-900 mb-2">
              Admin Sign In
            </h1>
            <p className="text-xs text-slate-600 mb-6 leading-relaxed">
              Authorized ProjectJr administrators only. Sessions are protected by signed{' '}
              <code className="font-mono">HttpOnly</code> cookies.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">Username</label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={fieldCls}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">Password</label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={fieldCls}
                  required
                />
              </div>
              {loginError && <p className="text-xs font-medium text-rose-600">{loginError}</p>}
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-full bg-brand-600 py-3 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In
              </button>
            </form>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead title="Operations Console" description="ProjectJr admin dashboard." />
      <section className="bg-skywash-50 pt-28 pb-20 min-h-[90vh]">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 tech-label font-semibold text-brand-700">
                  <ShieldCheck className="h-4 w-4" />
                  ProjectJr Ops
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase border ${
                    isMainAdmin
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {isMainAdmin ? 'Main Admin' : 'Admin'}
                </span>
              </div>
              <h1 className="font-display text-3xl font-extrabold text-navy-900">
                Welcome, {currentUser?.displayName || currentUser?.username}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  fetchEnquiries(filterStatus);
                  if (tab === 'billing') fetchBilling();
                  if (tab === 'admins' && isMainAdmin) fetchAdmins();
                  if (tab === 'activity') fetchActivity();
                }}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-navy-900 hover:border-brand-300"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-rose-300 hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {toast && (
            <div className="mb-5 rounded-2xl bg-emerald-600 text-white px-5 py-3 text-sm font-semibold shadow-lg">
              {toast}
            </div>
          )}

          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mb-7">
            {[
              { id: 'projects', label: 'Projects & Status', icon: FolderKanban, show: true },
              { id: 'billing', label: 'Bills & Payments', icon: Receipt, show: true },
              { id: 'admins', label: 'Manage Admins', icon: Users, show: isMainAdmin },
              { id: 'activity', label: 'Activity Log', icon: Activity, show: true },
            ]
              .filter((t) => t.show)
              .map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as AdminTab)}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold border transition-all ${
                    tab === t.id
                      ? 'bg-brand-600 text-white border-brand-600 shadow-blue-glow'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300'
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                </button>
              ))}
          </div>

          {/* ================= TAB 1: PROJECTS & STATUS ================= */}
          {tab === 'projects' && (
            <div>
              {/* Quick Counts */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                {[
                  ['Total', counts.total || 0],
                  ['Received', counts.submitted || 0],
                  ['Approved', counts.approved || 0],
                  ['Building', counts.in_progress || 0],
                  ['Delivered', counts.delivered || 0],
                  ['SMTP', mailerConfigured ? 'ON' : 'LOG'],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="tech-label text-[10px] text-slate-500">{label}</p>
                    <p className="font-display text-2xl font-extrabold text-navy-900 mt-0.5">{val}</p>
                  </div>
                ))}
              </div>

              {/* Filter Chips */}
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => setFilterStatus('')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-mono font-semibold border ${
                    filterStatus === '' ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  all
                </button>
                {ALL_STAGES.map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setFilterStatus(st.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-mono font-semibold border ${
                      filterStatus === st.key ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {st.shortLabel}
                  </button>
                ))}
              </div>

              {enquiries.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-600">
                  No projects match this filter yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Project List */}
                  <div className="lg:col-span-4 space-y-2.5 max-h-[820px] overflow-y-auto pr-1">
                    {enquiries.map((item) => {
                      const active = selected?.id === item.id;
                      const meta = getStageMeta(item.status);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className={`w-full text-left rounded-2xl border p-4 transition-all ${
                            active
                              ? 'border-brand-500 bg-brand-50 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-brand-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono text-[11px] font-bold text-brand-700">
                              {item.reference_id}
                            </span>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold ${meta.badgeClass}`}>
                              {meta.shortLabel}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-navy-900 truncate">{item.project_title}</p>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mt-1">
                            <span className="truncate">{item.full_name}</span>
                            <span className="font-mono font-semibold text-brand-700">
                              {item.progress_percent}%
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Detail Panel */}
                  {selected && (
                    <div className="lg:col-span-8 space-y-6">
                      {/* Header & Client Info */}
                      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="font-mono text-xs font-bold text-brand-700">
                                {selected.reference_id}
                              </span>
                              <a
                                href={`/project-status?id=${encodeURIComponent(selected.reference_id)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-brand-700"
                              >
                                View Public Status <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                            <h2 className="font-display text-2xl font-extrabold text-navy-900">
                              {selected.project_title}
                            </h2>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(selected.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-600"
                            title="Delete project"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                          {[
                            ['Client', selected.full_name],
                            ['Email', selected.email],
                            ['Phone / WhatsApp', selected.phone],
                            ['Organization', selected.organization || '—'],
                            ['Category', selected.category],
                            ['Budget / Timeline', `${selected.budget_range} · ${selected.timeline}`],
                          ].map(([k, v]) => (
                            <div key={k} className="rounded-xl bg-skywash-50 border border-slate-100 px-3 py-2.5">
                              <span className="text-slate-500 block">{k}</span>
                              <span className="font-semibold text-navy-900 break-words">{v}</span>
                            </div>
                          ))}
                        </div>

                        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
                          <p className="font-semibold text-navy-900 text-xs uppercase tracking-wider mb-1">Brief</p>
                          <p className="whitespace-pre-wrap leading-relaxed">{selected.description}</p>
                          <p className="mt-2 text-xs text-slate-600">
                            <strong className="text-navy-900">Expected Outcome:</strong> {selected.expected_outcome}
                          </p>
                        </div>

                        {/* Stage, Progress & Delivery Controls */}
                        <div className="border-t border-slate-100 pt-5 space-y-4">
                          <h3 className="font-display text-lg font-bold text-navy-900">
                            Approval & Build Stage Control
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Current Stage
                              </label>
                              <select
                                value={statusDraft}
                                onChange={(e) => {
                                  const next = e.target.value;
                                  setStatusDraft(next);
                                  setProgressDraft(getStageMeta(next).defaultProgress);
                                }}
                                className={fieldCls}
                              >
                                {ALL_STAGES.map((st) => (
                                  <option key={st.key} value={st.key}>
                                    {st.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Progress ({progressDraft}%)
                              </label>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                value={progressDraft}
                                onChange={(e) => setProgressDraft(Number(e.target.value))}
                                className="w-full accent-brand-600 mt-2.5"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Est. Delivery Date
                              </label>
                              <input
                                type="date"
                                value={estDeliveryDraft}
                                onChange={(e) => setEstDeliveryDraft(e.target.value)}
                                className={fieldCls}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                              Public Summary (shown to client on Project Status page)
                            </label>
                            <input
                              type="text"
                              value={publicSummaryDraft}
                              onChange={(e) => setPublicSummaryDraft(e.target.value)}
                              placeholder="e.g. Approved! Ordering ESP32 and DHT22 sensors."
                              className={fieldCls}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                              Internal Private Notes (admin only — hidden from client)
                            </label>
                            <textarea
                              rows={2}
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Cost breakdown notes, vendor links, follow-up reminders..."
                              className={fieldCls}
                            />
                          </div>

                          <button
                            type="button"
                            disabled={savingProject}
                            onClick={handleSaveProject}
                            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 disabled:opacity-60"
                          >
                            {savingProject && <Loader2 className="h-4 w-4 animate-spin" />}
                            Save Stage & Details
                          </button>
                        </div>
                      </div>

                      {/* Public Progress Updates Card */}
                      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft space-y-4">
                        <h3 className="font-display text-lg font-bold text-navy-900">
                          Post Public Progress Update
                        </h3>
                        <form onSubmit={handlePostUpdate} className="space-y-3">
                          <input
                            type="text"
                            value={updTitle}
                            onChange={(e) => setUpdTitle(e.target.value)}
                            placeholder="Update title (e.g. Components Ordered / Circuit Tested)"
                            className={fieldCls}
                            required
                          />
                          <textarea
                            rows={2}
                            value={updMsg}
                            onChange={(e) => setUpdMsg(e.target.value)}
                            placeholder="Short message shown on the customer's Project Status timeline..."
                            className={fieldCls}
                            required
                          />
                          <button
                            type="submit"
                            disabled={postingUpd}
                            className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Post Update
                          </button>
                        </form>

                        {selected.updates.length > 0 && (
                          <div className="space-y-2 pt-2">
                            {selected.updates.map((u) => (
                              <div key={u.id} className="flex items-start justify-between gap-3 rounded-xl bg-skywash-50 border border-slate-100 px-4 py-3 text-xs">
                                <div>
                                  <p className="font-bold text-navy-900">
                                    {u.title}{' '}
                                    <span className="font-mono font-normal text-slate-400">
                                      · {new Date(u.created_at).toLocaleString()}
                                    </span>
                                  </p>
                                  <p className="text-slate-600 mt-0.5">{u.message}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUpdate(u.id)}
                                  className="text-slate-400 hover:text-rose-600 shrink-0"
                                  title="Delete update"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Itemized Bill & Payment Editor */}
                      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
                            <Receipt className="h-5 w-5 text-brand-600" />
                            Bill & Invoice Editor
                          </h3>
                          {selected.bill && (
                            <span className="font-mono text-xs font-bold text-brand-700 bg-brand-50 px-3 py-1 rounded-full">
                              {selected.bill.invoice_number}
                            </span>
                          )}
                        </div>

                        <div className="space-y-2.5">
                          {billItems.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Item description (e.g. Arduino Uno + Sensors)"
                                value={item.label}
                                onChange={(e) => {
                                  const next = [...billItems];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  setBillItems(next);
                                }}
                                className={fieldCls}
                              />
                              <input
                                type="number"
                                min={0}
                                placeholder="₹"
                                value={item.amount}
                                onChange={(e) => {
                                  const next = [...billItems];
                                  next[idx] = { ...next[idx], amount: Number(e.target.value) || 0 };
                                  setBillItems(next);
                                }}
                                className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-mono text-navy-900 focus:border-brand-500 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setBillItems(billItems.filter((_, i) => i !== idx))}
                                className="p-2 text-slate-400 hover:text-rose-600"
                                aria-label="Remove bill item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => setBillItems([...billItems, { label: '', amount: 0 }])}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Line Item
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Discount (₹)</label>
                            <input
                              type="number"
                              min={0}
                              value={billDiscount}
                              onChange={(e) => setBillDiscount(Number(e.target.value) || 0)}
                              className={fieldCls}
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Amount Paid (₹)</label>
                            <input
                              type="number"
                              min={0}
                              value={billPaid}
                              onChange={(e) => setBillPaid(Number(e.target.value) || 0)}
                              className={fieldCls}
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Payment Status</label>
                            <select
                              value={billPayStatus}
                              onChange={(e) => setBillPayStatus(e.target.value as 'unpaid' | 'partial' | 'paid')}
                              className={fieldCls}
                            >
                              <option value="unpaid">Unpaid</option>
                              <option value="partial">Partial</option>
                              <option value="paid">Paid</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Due Date</label>
                            <input
                              type="date"
                              value={billDue}
                              onChange={(e) => setBillDue(e.target.value)}
                              className={fieldCls}
                            />
                          </div>
                        </div>

                        <input
                          type="text"
                          value={billNote}
                          onChange={(e) => setBillNote(e.target.value)}
                          placeholder="Payment note (e.g. 50% advance via UPI, balance on delivery)"
                          className={fieldCls}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-skywash-50 border border-brand-100 px-4 py-3 text-sm">
                          <div className="flex flex-wrap gap-5 font-mono">
                            <span className="text-slate-600">Total: <strong className="text-navy-900">{formatINR(billTotal)}</strong></span>
                            <span className="text-emerald-700">Paid: <strong>{formatINR(billPaid)}</strong></span>
                            <span className="text-rose-700">Due: <strong>{formatINR(billBalance)}</strong></span>
                          </div>
                          <button
                            type="button"
                            disabled={savingBill}
                            onClick={handleSaveBill}
                            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                          >
                            {savingBill && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            Save Bill
                          </button>
                        </div>
                      </div>

                      {/* Attachments & Email Logs */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
                          <p className="tech-label text-[10px] font-semibold text-slate-500 mb-3">
                            Attachments ({selected.attachments.length})
                          </p>
                          {selected.attachments.length === 0 ? (
                            <p className="text-xs text-slate-500">No files attached.</p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {selected.attachments.map((att) => (
                                <a
                                  key={att.id}
                                  href={apiUrl(`/api/admin/files/${att.id}`)}
                                  className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  {att.original_name}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
                          <p className="tech-label text-[10px] font-semibold text-slate-500 mb-3 flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5" /> Email Log ({selected.emailLogs.length})
                          </p>
                          <div className="space-y-1.5">
                            {selected.emailLogs.map((l) => (
                              <div key={l.id} className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-lg">
                                <span className="truncate text-slate-700">{l.email_type} → {l.recipient}</span>
                                <span className="font-mono text-[10px] font-bold uppercase text-brand-700">{l.status}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 2: BILLING OVERVIEW ================= */}
          {tab === 'billing' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
                  <p className="tech-label text-[10px] text-slate-500">Total Billed</p>
                  <p className="font-display text-3xl font-extrabold text-navy-900 mt-1">{formatINR(billTotals.billed)}</p>
                </div>
                <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6">
                  <p className="tech-label text-[10px] text-emerald-700">Collected</p>
                  <p className="font-display text-3xl font-extrabold text-emerald-800 mt-1">{formatINR(billTotals.collected)}</p>
                </div>
                <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-6">
                  <p className="tech-label text-[10px] text-rose-700">Balance Pending</p>
                  <p className="font-display text-3xl font-extrabold text-rose-800 mt-1">{formatINR(billTotals.pending)}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white shadow-soft overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[680px]">
                  <thead className="border-b border-slate-100 bg-skywash-50 text-xs font-mono uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Invoice</th>
                      <th className="px-5 py-3.5">Project</th>
                      <th className="px-5 py-3.5">Client</th>
                      <th className="px-5 py-3.5">Total</th>
                      <th className="px-5 py-3.5">Paid</th>
                      <th className="px-5 py-3.5">Due</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allBills.map((b) => (
                      <tr key={b.invoice_number} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-brand-700">{b.invoice_number}</td>
                        <td className="px-5 py-3.5 font-semibold text-navy-900">
                          {b.project_title}
                          <span className="block text-[11px] font-mono text-slate-400">{b.reference_id}</span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{b.client_name}</td>
                        <td className="px-5 py-3.5 font-mono font-semibold">{formatINR(b.total_amount)}</td>
                        <td className="px-5 py-3.5 font-mono text-emerald-700">{formatINR(b.amount_paid)}</td>
                        <td className="px-5 py-3.5 font-mono text-rose-700">{formatINR(b.balance_due)}</td>
                        <td className="px-5 py-3.5">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase text-slate-700">
                            {b.payment_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {allBills.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                          No bills generated yet. Open any project in the Projects tab to create a bill.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 3: MANAGE ADMINS (MAIN ADMIN ONLY) ================= */}
          {tab === 'admins' && isMainAdmin && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft">
                <h2 className="font-display text-xl font-bold text-navy-900 mb-2 flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-brand-600" />
                  Create New Admin
                </h2>
                <p className="text-xs text-slate-600 mb-5 leading-relaxed">
                  New admins can manage all projects, status updates, and bills — but they{' '}
                  <strong>cannot</strong> create or delete admin accounts.
                </p>
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Display Name</label>
                    <input
                      type="text"
                      value={newDisplayName}
                      onChange={(e) => setNewDisplayName(e.target.value)}
                      placeholder="e.g. Rahul (Hardware)"
                      className={fieldCls}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Username</label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value.toLowerCase())}
                      placeholder="e.g. rahul_pj"
                      className={`${fieldCls} font-mono`}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Password (min 8 chars)</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={fieldCls}
                      minLength={8}
                      required
                    />
                  </div>
                  {adminFormError && <p className="text-xs font-medium text-rose-600">{adminFormError}</p>}
                  <button
                    type="submit"
                    disabled={creatingAdmin}
                    className="w-full rounded-full bg-brand-600 py-3 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 disabled:opacity-60"
                  >
                    {creatingAdmin ? 'Creating...' : 'Create Admin Login'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft">
                <h2 className="font-display text-xl font-bold text-navy-900 mb-4">
                  Existing Admins ({adminList.length})
                </h2>
                <div className="space-y-3">
                  {adminList.map((adm) => (
                    <div
                      key={adm.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-skywash-50 p-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-navy-900">{adm.display_name}</span>
                          <span className="font-mono text-xs text-slate-500">@{adm.username}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                              adm.role === 'main'
                                ? 'bg-brand-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-700'
                            }`}
                          >
                            {adm.role}
                          </span>
                          {!adm.is_active && (
                            <span className="rounded-full bg-rose-100 text-rose-700 px-2 py-0.5 text-[10px] font-mono font-bold uppercase">
                              Disabled
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Last login: {adm.last_login_at ? new Date(adm.last_login_at).toLocaleString() : 'Never'}
                        </p>
                      </div>

                      {adm.role !== 'main' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleResetPassword(adm)}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-300"
                            title="Reset password"
                          >
                            <KeyRound className="h-3.5 w-3.5" /> Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleAdmin(adm)}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300"
                          >
                            {adm.is_active ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAdmin(adm)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:text-rose-600"
                            title="Delete admin"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 4: ACTIVITY LOG ================= */}
          {tab === 'activity' && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
              <h2 className="font-display text-xl font-bold text-navy-900 mb-4">
                Recent Activity Audit Log
              </h2>
              <div className="space-y-2">
                {activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-brand-700">@{log.actor_username}</span>
                      <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-600">
                        {log.action.replaceAll('_', ' ')}
                      </span>
                      <span className="font-semibold text-navy-900">{log.target}</span>
                      {log.details && <span className="text-slate-600">— {log.details}</span>}
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                ))}
                {activityLogs.length === 0 && (
                  <p className="text-sm text-slate-500 py-6 text-center">No activity logged yet.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
