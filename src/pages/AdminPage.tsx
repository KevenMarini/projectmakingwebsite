import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowDownCircle,
  ArrowRightLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderKanban,
  Inbox,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  PhoneCall,
  Plus,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { apiUrl } from '../config/api';
import { ALL_STAGES, formatINR, getStageMeta } from '../config/stages';
import { SeoHead } from '../components/SeoHead';

const TOKEN_KEY = 'pj_admin_token';

function getStoredToken(): string {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function setStoredToken(token: string) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

function authFetch(path: string, init: RequestInit = {}) {
  const token = getStoredToken();
  const headers = new Headers(init.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: 'include',
  });
}

interface AdminUser {
  id: number;
  username: string;
  displayName?: string;
  display_name?: string;
  role: 'main' | 'manager' | 'admin';
  is_active?: number | boolean;
  created_by?: string;
  created_at?: string;
  last_login_at?: string;
  institution_kind?: string;
  institution_id?: number | null;
  institution_name?: string;
  area_id?: number | null;
  area_name?: string;
  institutions?: { id: number; kind: string; name: string }[];
  areas?: { id: number; name: string }[];
}

interface CatalogArea {
  id: number;
  name: string;
}

interface CatalogInstitution {
  id: number;
  kind: 'school' | 'college';
  name: string;
  area_id: number | null;
  area_name: string;
}

interface DirectContactRecord {
  id: number;
  label: string;
  phone: string;
  note: string;
  whatsapp_enabled: boolean;
  is_active: boolean;
  created_at?: string;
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
  pool_status: 'available' | 'claimed' | 'dropped';
  assigned_admin_id: number | null;
  assigned_admin_username: string;
  assigned_admin_name: string;
  assigned_at: string;
  dropped_by_username: string;
  dropped_reason: string;
  transfer_to_admin_id: number | null;
  transfer_to_username: string;
  transfer_to_name: string;
  transfer_note: string;
  institution_kind?: string;
  institution_id?: number | null;
  area_id?: number | null;
  area_name?: string;
  passed_on?: boolean | number;
  matched_admin_names?: string[];
  is_matched_queue?: boolean;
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

type AdminTab = 'projects' | 'billing' | 'locations' | 'contacts' | 'admins' | 'activity';
type PoolView = 'matched' | 'available' | 'dropped' | 'mine' | 'transfers' | 'all_master';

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
  const [poolView, setPoolView] = useState<PoolView>('available');
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [poolCounts, setPoolCounts] = useState({
    matched: 0,
    available: 0,
    dropped: 0,
    mine: 0,
    transfers: 0,
    all_master: 0,
  });
  const [filterStatus, setFilterStatus] = useState('');
  const [loadingList, setLoadingList] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Safe active admin directory (for transfer dropdown)
  const [directory, setDirectory] = useState<AdminUser[]>([]);

  // Project edit state
  const [statusDraft, setStatusDraft] = useState('submitted');
  const [progressDraft, setProgressDraft] = useState(5);
  const [estDeliveryDraft, setEstDeliveryDraft] = useState('');
  const [publicSummaryDraft, setPublicSummaryDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [savingProject, setSavingProject] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [toastTone, setToastTone] = useState<'ok' | 'err'>('ok');

  // Drop / Transfer form state
  const [dropReason, setDropReason] = useState('');
  const [transferTargetId, setTransferTargetId] = useState('');
  const [transferNote, setTransferNote] = useState('');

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
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'manager'>('admin');
  const [newAdminInstIds, setNewAdminInstIds] = useState<number[]>([]);
  const [newAdminAreaIds, setNewAdminAreaIds] = useState<number[]>([]);
  const [editingAdminId, setEditingAdminId] = useState<number | null>(null);
  const [editInstIds, setEditInstIds] = useState<number[]>([]);
  const [editAreaIds, setEditAreaIds] = useState<number[]>([]);
  const [editRole, setEditRole] = useState<'admin' | 'manager'>('admin');
  const [adminFormError, setAdminFormError] = useState('');
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  // Main / Manager: edit customer & project details
  const [editingDetails, setEditingDetails] = useState(false);
  const [detailDraft, setDetailDraft] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    areaName: '',
    projectTitle: '',
    category: '',
    description: '',
    expectedOutcome: '',
    budgetRange: '',
    timeline: '',
  });

  // Main admin: Schools, Colleges & Areas tab
  const [areas, setAreas] = useState<CatalogArea[]>([]);
  const [institutions, setInstitutions] = useState<CatalogInstitution[]>([]);
  const [areaInput, setAreaInput] = useState('');
  const [instKindInput, setInstKindInput] = useState<'school' | 'college'>('school');
  const [instNameInput, setInstNameInput] = useState('');
  const [instAreaIdInput, setInstAreaIdInput] = useState('');

  // Main admin: Direct Contact Numbers shown after enquiry submission
  const [contactList, setContactList] = useState<DirectContactRecord[]>([]);
  const [contactLabelInput, setContactLabelInput] = useState('');
  const [contactPhoneInput, setContactPhoneInput] = useState('');
  const [contactNoteInput, setContactNoteInput] = useState('');
  const [contactWaInput, setContactWaInput] = useState(true);
  const [savingContact, setSavingContact] = useState(false);
  const [editingContactId, setEditingContactId] = useState<number | null>(null);
  const [editContactDraft, setEditContactDraft] = useState({
    label: '',
    phone: '',
    note: '',
    whatsappEnabled: true,
  });

  // Activity log tab
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const isMainAdmin = currentUser?.role === 'main';
  const isManagerAdmin = currentUser?.role === 'manager';
  const isPrivileged = isMainAdmin || isManagerAdmin;

  const notify = (msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToastTone(tone);
    setToast(msg);
    window.setTimeout(() => setToast(''), 3400);
  };

  const checkSession = useCallback(async () => {
    try {
      const res = await authFetch('/api/admin/session');
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setCurrentUser(data.user || null);
      setMailerConfigured(Boolean(data.mailerConfigured));
      if (data.user?.role === 'main' || data.user?.role === 'manager') setPoolView('all_master');
      else if (data.user) setPoolView('matched');
    } catch {
      setAuthenticated(false);
    } finally {
      setChecking(false);
    }
  }, []);

  const fetchEnquiries = useCallback(
    async (view = poolView, status = filterStatus) => {
      setLoadingList(true);
      try {
        const params = new URLSearchParams({ view });
        if (status) params.set('status', status);
        const res = await authFetch(`/api/admin/enquiries?${params.toString()}`);
        if (res.status === 401) {
          setStoredToken('');
          setAuthenticated(false);
          return;
        }
        const data = await res.json();
        setEnquiries(data.enquiries || []);
        if (data.poolCounts) setPoolCounts(data.poolCounts);
        setMailerConfigured(Boolean(data.mailerConfigured));
      } finally {
        setLoadingList(false);
      }
    },
    [poolView, filterStatus]
  );

  const fetchDirectory = useCallback(async () => {
    const res = await authFetch('/api/admin/directory');
    if (res.ok) {
      const data = await res.json();
      setDirectory(data.admins || []);
    }
  }, []);

  const fetchBilling = useCallback(async () => {
    const res = await authFetch('/api/admin/billing');
    if (res.ok) {
      const data = await res.json();
      setAllBills(data.bills || []);
      setBillTotals(data.totals || { billed: 0, collected: 0, pending: 0 });
    }
  }, []);

  const fetchAdmins = useCallback(async () => {
    const res = await authFetch('/api/admin/users');
    if (res.ok) {
      const data = await res.json();
      setAdminList(data.admins || []);
    }
  }, []);

  const fetchActivity = useCallback(async () => {
    const res = await authFetch('/api/admin/activity');
    if (res.ok) {
      const data = await res.json();
      setActivityLogs(data.logs || []);
    }
  }, []);

  const fetchCatalog = useCallback(async () => {
    const res = await fetch(apiUrl('/api/public/catalog'));
    if (res.ok) {
      const data = await res.json();
      setAreas(data.areas || []);
      setInstitutions(data.institutions || []);
    }
  }, []);

  const fetchContacts = useCallback(async () => {
    const res = await authFetch('/api/admin/contacts');
    if (res.ok) {
      const data = await res.json();
      setContactList(data.contacts || []);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (!authenticated) return;
    fetchEnquiries(poolView, filterStatus);
    fetchDirectory();
    fetchCatalog();
  }, [authenticated, poolView, filterStatus, fetchEnquiries, fetchDirectory, fetchCatalog]);

  useEffect(() => {
    if (!authenticated) return;
    if (tab === 'billing') fetchBilling();
    if (tab === 'contacts' && isMainAdmin) fetchContacts();
    if (tab === 'admins' && isMainAdmin) fetchAdmins();
    if (tab === 'activity' && isPrivileged) fetchActivity();
  }, [authenticated, tab, isMainAdmin, isPrivileged, fetchBilling, fetchContacts, fetchAdmins, fetchActivity]);

  const selected = enquiries.find((e) => e.id === selectedId) || enquiries[0] || null;

  useEffect(() => {
    if (!selected) return;
    setStatusDraft(selected.status);
    setProgressDraft(selected.progress_percent ?? 5);
    setEstDeliveryDraft(selected.estimated_delivery || '');
    setPublicSummaryDraft(selected.public_summary || '');
    setNoteDraft(selected.admin_notes || '');
    setDropReason('');
    setTransferTargetId('');
    setTransferNote('');
    setEditingDetails(false);
    setDetailDraft({
      fullName: selected.full_name || '',
      email: selected.email || '',
      phone: selected.phone || '',
      organization: selected.organization || '',
      areaName: selected.area_name || '',
      projectTitle: selected.project_title || '',
      category: selected.category || '',
      description: selected.description || '',
      expectedOutcome: selected.expected_outcome || '',
      budgetRange: selected.budget_range || '',
      timeline: selected.timeline || '',
    });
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
        { label: 'Build, Coding & Testing', amount: 500 },
      ]);
      setBillDiscount(0);
      setBillPaid(0);
      setBillPayStatus('unpaid');
      setBillDue('');
      setBillNote('');
    }
  }, [selected]);

  const canModifySelected = Boolean(
    selected &&
      (isPrivileged ||
        (selected.pool_status === 'claimed' &&
          Number(selected.assigned_admin_id) === Number(currentUser?.id)))
  );

  const isIncomingTransferForMe = Boolean(
    selected && Number(selected.transfer_to_admin_id) === Number(currentUser?.id)
  );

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
      // Save Bearer token so login works reliably even when browsers block third-party cookies!
      if (data.token) setStoredToken(data.token);
      setCurrentUser(data.user);
      setAuthenticated(true);
      setPoolView(data.user?.role === 'main' || data.user?.role === 'manager' ? 'all_master' : 'matched');
      setPassword('');
    } catch {
      setLoginError('Unable to reach backend API server. Wait ~30s if Render is waking up and retry.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await authFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    setStoredToken('');
    setAuthenticated(false);
    setCurrentUser(null);
    setEnquiries([]);
    setSelectedId(null);
    setTab('projects');
  };

  const handleAcceptProject = async (proj: EnquiryRecord) => {
    setActionBusy(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${proj.id}/accept`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || 'Could not accept project.', 'err');
        return;
      }
      notify(`Accepted ${proj.reference_id}! Moved to My Projects.`);
      setPoolView('mine');
      setSelectedId(proj.id);
      await fetchEnquiries('mine', filterStatus);
    } finally {
      setActionBusy(false);
    }
  };

  const handleDropProject = async () => {
    if (!selected) return;
    if (!window.confirm(`Drop ${selected.reference_id} into Dropped Down so another admin can take it?`)) return;
    setActionBusy(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${selected.id}/drop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: dropReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || 'Could not drop project.', 'err');
        return;
      }
      notify(`Moved ${selected.reference_id} to Dropped Down pool.`);
      setSelectedId(null);
      await fetchEnquiries(poolView, filterStatus);
    } finally {
      setActionBusy(false);
    }
  };

  const handleTransferProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !transferTargetId) return;
    setActionBusy(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${selected.id}/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetAdminId: Number(transferTargetId),
          note: transferNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || 'Could not send transfer.', 'err');
        return;
      }
      setTransferTargetId('');
      setTransferNote('');
      notify('Transfer request sent! Waiting for the other admin to accept.');
      await fetchEnquiries(poolView, filterStatus);
    } finally {
      setActionBusy(false);
    }
  };

  const handleAcceptTransfer = async (proj: EnquiryRecord) => {
    setActionBusy(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${proj.id}/accept-transfer`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || 'Could not accept transfer.', 'err');
        return;
      }
      notify(`Transfer accepted! ${proj.reference_id} is now in My Projects.`);
      setPoolView('mine');
      setSelectedId(proj.id);
      await fetchEnquiries('mine', filterStatus);
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeclineTransfer = async (proj: EnquiryRecord) => {
    setActionBusy(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${proj.id}/decline-transfer`, { method: 'POST' });
      if (res.ok) {
        notify('Transfer request cleared.');
        await fetchEnquiries(poolView, filterStatus);
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleDownloadAttachment = async (att: AttachmentRecord) => {
    try {
      const res = await authFetch(`/api/admin/files/${att.id}`);
      if (!res.ok) {
        notify('Could not download attachment.', 'err');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = att.original_name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      notify('Download failed.', 'err');
    }
  };

  const handleSaveProject = async () => {
    if (!selected) return;
    setSavingProject(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: statusDraft,
          progressPercent: progressDraft,
          estimatedDelivery: estDeliveryDraft,
          publicSummary: publicSummaryDraft,
          adminNotes: noteDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || 'Could not save.', 'err');
        return;
      }
      await fetchEnquiries(poolView, filterStatus);
      notify('Project status & details saved.');
    } finally {
      setSavingProject(false);
    }
  };

  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !updTitle.trim() || !updMsg.trim()) return;
    setPostingUpd(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${selected.id}/updates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: statusDraft, title: updTitle, message: updMsg }),
      });
      if (res.ok) {
        setUpdTitle('');
        setUpdMsg('');
        await fetchEnquiries(poolView, filterStatus);
        notify('Public update posted to Project Status.');
      } else {
        const d = await res.json();
        notify(d?.error || 'Could not post update.', 'err');
      }
    } finally {
      setPostingUpd(false);
    }
  };

  const handleDeleteUpdate = async (updateId: number) => {
    if (!selected) return;
    await authFetch(`/api/admin/enquiries/${selected.id}/updates/${updateId}`, { method: 'DELETE' });
    await fetchEnquiries(poolView, filterStatus);
  };

  const handleSaveBill = async () => {
    if (!selected) return;
    setSavingBill(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${selected.id}/bill`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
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
        await fetchEnquiries(poolView, filterStatus);
        notify('Bill & payment status updated.');
      } else {
        const d = await res.json();
        notify(d?.error || 'Could not save bill.', 'err');
      }
    } finally {
      setSavingBill(false);
    }
  };

  const handleDeleteEnquiry = async (id: number) => {
    if (!window.confirm('Delete this project enquiry, bill, and attachments permanently?')) return;
    const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (selectedId === id) setSelectedId(null);
      await fetchEnquiries(poolView, filterStatus);
      notify('Project deleted.');
    }
  };

  const handlePassOnProject = async (proj: EnquiryRecord) => {
    setActionBusy(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${proj.id}/pass-on`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || 'Could not pass on project.', 'err');
        return;
      }
      notify(
        data.openToAll
          ? `${proj.reference_id} moved to All Available for every sub-admin.`
          : `Rejected ${proj.reference_id}. Still reserved for ${data.remainingMatched} other matching sub-admin(s).`
      );
      setSelectedId(null);
      await fetchEnquiries(poolView, filterStatus);
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaInput.trim()) return;
    const res = await authFetch('/api/admin/areas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: areaInput.trim() }),
    });
    if (res.ok) {
      setAreaInput('');
      await fetchCatalog();
      notify('Area added.');
    } else {
      const d = await res.json();
      notify(d?.error || 'Could not add area.', 'err');
    }
  };

  const handleDeleteArea = async (id: number) => {
    await authFetch(`/api/admin/areas/${id}`, { method: 'DELETE' });
    await fetchCatalog();
    notify('Area removed.');
  };

  const handleAddInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instNameInput.trim()) return;
    const linkedArea = areas.find((a) => String(a.id) === instAreaIdInput);
    const res = await authFetch('/api/admin/institutions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: instKindInput,
        name: instNameInput.trim(),
        areaId: linkedArea?.id || null,
        areaName: linkedArea?.name || '',
      }),
    });
    if (res.ok) {
      setInstNameInput('');
      setInstAreaIdInput('');
      await fetchCatalog();
      notify(`Added ${instKindInput}.`);
    } else {
      const d = await res.json();
      notify(d?.error || 'Could not add school/college.', 'err');
    }
  };

  const handleDeleteInstitution = async (id: number) => {
    await authFetch(`/api/admin/institutions/${id}`, { method: 'DELETE' });
    await fetchCatalog();
    notify('Removed entry.');
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactLabelInput.trim() || !contactPhoneInput.trim()) return;
    setSavingContact(true);
    try {
      const res = await authFetch('/api/admin/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: contactLabelInput.trim(),
          phone: contactPhoneInput.trim(),
          note: contactNoteInput.trim(),
          whatsappEnabled: contactWaInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || 'Could not add contact number.', 'err');
        return;
      }
      setContactLabelInput('');
      setContactPhoneInput('');
      setContactNoteInput('');
      setContactWaInput(true);
      await fetchContacts();
      notify('Added direct contact number.');
    } finally {
      setSavingContact(false);
    }
  };

  const startEditContact = (c: DirectContactRecord) => {
    setEditingContactId(c.id);
    setEditContactDraft({
      label: c.label,
      phone: c.phone,
      note: c.note || '',
      whatsappEnabled: Boolean(c.whatsapp_enabled),
    });
  };

  const handleSaveContactEdit = async (id: number) => {
    const res = await authFetch(`/api/admin/contacts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editContactDraft),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error || 'Could not update contact number.', 'err');
      return;
    }
    setEditingContactId(null);
    await fetchContacts();
    notify('Updated contact number.');
  };

  const handleToggleContactActive = async (c: DirectContactRecord) => {
    const res = await authFetch(`/api/admin/contacts/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !c.is_active }),
    });
    if (res.ok) {
      await fetchContacts();
      notify(c.is_active ? 'Contact hidden from customers.' : 'Contact visible to customers.');
    }
  };

  const handleDeleteContact = async (id: number) => {
    if (!window.confirm('Delete this contact number?')) return;
    const res = await authFetch(`/api/admin/contacts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await fetchContacts();
      notify('Deleted contact number.');
    }
  };

  const handleSaveDetails = async () => {
    if (!selected) return;
    setSavingProject(true);
    try {
      const res = await authFetch(`/api/admin/enquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(detailDraft),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error || 'Could not update details.', 'err');
        return;
      }
      setEditingDetails(false);
      await fetchEnquiries(poolView, filterStatus);
      notify('Customer & project details updated.');
    } finally {
      setSavingProject(false);
    }
  };

  const toggleId = (list: number[], id: number) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const startEditAdmin = (adm: AdminUser) => {
    setEditingAdminId(adm.id);
    setEditRole(adm.role === 'manager' ? 'manager' : 'admin');
    setEditInstIds((adm.institutions || []).map((i) => Number(i.id)));
    setEditAreaIds((adm.areas || []).map((a) => Number(a.id)));
  };

  const handleSaveAdminCoverage = async (adm: AdminUser) => {
    const selectedInsts = institutions
      .filter((i) => editInstIds.includes(i.id))
      .map((i) => ({ id: i.id, kind: i.kind, name: i.name }));
    const selectedAreas = areas
      .filter((a) => editAreaIds.includes(a.id))
      .map((a) => ({ id: a.id, name: a.name }));

    const res = await authFetch(`/api/admin/users/${adm.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: editRole,
        institutions: selectedInsts,
        areas: selectedAreas,
      }),
    });
    if (res.ok) {
      setEditingAdminId(null);
      await fetchAdmins();
      await fetchDirectory();
      notify(`Updated coverage & role for @${adm.username}.`);
    } else {
      const d = await res.json();
      notify(d?.error || 'Could not update admin.', 'err');
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminFormError('');
    setCreatingAdmin(true);
    try {
      const chosenInsts = institutions
        .filter((i) => newAdminInstIds.includes(i.id))
        .map((i) => ({ id: i.id, kind: i.kind, name: i.name }));
      const chosenAreas = areas
        .filter((a) => newAdminAreaIds.includes(a.id))
        .map((a) => ({ id: a.id, name: a.name }));
      const res = await authFetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: newUsername,
          displayName: newDisplayName,
          password: newPassword,
          role: newAdminRole,
          institutions: chosenInsts,
          areas: chosenAreas,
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
      setNewAdminRole('admin');
      setNewAdminInstIds([]);
      setNewAdminAreaIds([]);
      await fetchAdmins();
      await fetchDirectory();
      notify(`Created ${newAdminRole} account @${data.admin.username}.`);
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleToggleAdmin = async (adm: AdminUser) => {
    const res = await authFetch(`/api/admin/users/${adm.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !adm.is_active }),
    });
    if (res.ok) {
      await fetchAdmins();
      await fetchDirectory();
      notify(adm.is_active ? 'Admin disabled.' : 'Admin re-enabled.');
    }
  };

  const handleResetPassword = async (adm: AdminUser) => {
    const next = window.prompt(`Enter a new password (min 8 chars) for @${adm.username}:`);
    if (!next || next.length < 8) return;
    const res = await authFetch(`/api/admin/users/${adm.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword: next }),
    });
    if (res.ok) notify(`Password reset for @${adm.username}.`);
  };

  const handleDeleteAdmin = async (adm: AdminUser) => {
    if (!window.confirm(`Permanently delete admin account @${adm.username}?`)) return;
    const res = await authFetch(`/api/admin/users/${adm.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error || 'Could not delete admin.', 'err');
      return;
    }
    await fetchAdmins();
    await fetchDirectory();
    notify(`Deleted @${adm.username}.`);
  };

  const billSubtotal = billItems.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const billTotal = Math.max(0, billSubtotal - (Number(billDiscount) || 0));
  const billBalance = Math.max(0, billTotal - (Number(billPaid) || 0));
  const fieldCls =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100';

  const poolTabs: { id: PoolView; label: string; count: number; show: boolean }[] = [
    { id: 'matched', label: isPrivileged ? 'Matched Queue' : 'For You (Matched)', count: poolCounts.matched, show: true },
    { id: 'available', label: 'All Available', count: poolCounts.available, show: true },
    { id: 'dropped', label: 'Dropped Down', count: poolCounts.dropped, show: true },
    { id: 'mine', label: 'My Projects', count: poolCounts.mine, show: true },
    { id: 'transfers', label: 'Transfers', count: poolCounts.transfers, show: true },
    { id: 'all_master', label: 'All Overview', count: poolCounts.all_master, show: isPrivileged },
  ];

  const otherAdmins = directory.filter((a) => Number(a.id) !== Number(selected?.assigned_admin_id));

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
            <p className="tech-label text-[10px] font-semibold text-brand-700 mb-1">Restricted Console</p>
            <h1 className="font-display text-2xl font-extrabold text-navy-900 mb-2">Admin Sign In</h1>
            <p className="text-xs text-slate-600 mb-6 leading-relaxed">
              Authorized ProjectJr administrators only. Uses secure token sessions compatible across all browsers.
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
                      : isManagerAdmin
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {isMainAdmin ? 'Main Admin' : isManagerAdmin ? 'Manager Admin' : 'Sub Admin'}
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
                  fetchEnquiries(poolView, filterStatus);
                  fetchDirectory();
                  if (tab === 'billing') fetchBilling();
                  if (tab === 'contacts' && isMainAdmin) fetchContacts();
                  if (tab === 'admins' && isMainAdmin) fetchAdmins();
                  if (tab === 'activity' && isPrivileged) fetchActivity();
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
            <div
              className={`mb-5 rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-lg ${
                toastTone === 'err' ? 'bg-rose-600' : 'bg-emerald-600'
              }`}
            >
              {toast}
            </div>
          )}

          {/* Top Nav Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { id: 'projects', label: 'Projects & Pool', icon: FolderKanban, show: true },
              { id: 'billing', label: 'Bills & Payments', icon: Receipt, show: true },
              { id: 'locations', label: 'Schools & Areas', icon: MapPin, show: isMainAdmin },
              { id: 'contacts', label: 'Direct Contacts', icon: PhoneCall, show: isMainAdmin },
              { id: 'admins', label: 'Manage Admins', icon: Users, show: isMainAdmin },
              { id: 'activity', label: 'Activity Log', icon: Activity, show: isPrivileged },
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

          {/* ================= TAB 1: PROJECTS & POOL ================= */}
          {tab === 'projects' && (
            <div>
              {/* Pool View Switcher: All Available | Dropped Down | My Projects | Transfers | Main Overview */}
              <div className="flex flex-wrap items-center gap-2 mb-4 p-2 rounded-2xl bg-white border border-slate-200 shadow-sm">
                {poolTabs
                  .filter((p) => p.show)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPoolView(p.id);
                        setSelectedId(null);
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                        poolView === p.id
                          ? 'bg-navy-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-mono ${
                          poolView === p.id ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-700'
                        }`}
                      >
                        {p.count}
                      </span>
                    </button>
                  ))}
                <span className="ml-auto hidden lg:inline pr-3 text-[11px] font-mono text-slate-400">
                  SMTP: {mailerConfigured ? 'ON' : 'LOG'}
                </span>
              </div>

              {/* Stage Chips — shown ONLY under My Projects and Main Overview */}
              {(poolView === 'mine' || poolView === 'all_master') && (
                <div className="flex flex-wrap gap-1.5 mb-5">
                  <button
                    type="button"
                    onClick={() => setFilterStatus('')}
                    className={`rounded-full px-3 py-1 text-[11px] font-mono font-semibold border ${
                      filterStatus === '' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    all stages
                  </button>
                  {ALL_STAGES.map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setFilterStatus(st.key)}
                      className={`rounded-full px-3 py-1 text-[11px] font-mono font-semibold border ${
                        filterStatus === st.key ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {st.shortLabel}
                    </button>
                  ))}
                </div>
              )}

              {enquiries.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
                  <Inbox className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-navy-900">No projects in this list right now.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {poolView === 'available'
                      ? 'New enquiries will appear here for admins to accept.'
                      : poolView === 'dropped'
                        ? 'Dropped projects from other admins will appear here.'
                        : poolView === 'transfers'
                          ? 'Incoming transfer requests addressed to you appear here.'
                          : 'Accept a project from "All Available" to start working on it.'}
                  </p>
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
                            <span className="font-mono text-[11px] font-bold text-brand-700">{item.reference_id}</span>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold ${meta.badgeClass}`}>
                              {meta.shortLabel}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-navy-900 truncate">{item.project_title}</p>
                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-slate-500 mt-1.5">
                            <span className="truncate">{item.full_name}</span>
                            <span className="font-mono font-semibold text-brand-700">{item.progress_percent}%</span>
                          </div>
                          {/* Assignment / Transfer / Dropped Badges */}
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.pool_status === 'claimed' && (
                              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                                Taken by: {item.assigned_admin_name || item.assigned_admin_username}
                              </span>
                            )}
                            {item.pool_status === 'dropped' && (
                              <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                                Dropped by @{item.dropped_by_username || 'admin'}
                              </span>
                            )}
                            {item.transfer_to_username && (
                              <span className="rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                                Transfer → @{item.transfer_to_username}
                              </span>
                            )}
                            {item.is_matched_queue && (
                              <span className="rounded-full bg-brand-50 border border-brand-200 px-2 py-0.5 text-[10px] font-semibold text-brand-700 inline-flex items-center gap-1">
                                <Sparkles className="h-2.5 w-2.5" /> Matched
                              </span>
                            )}
                            {item.area_name && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                                {item.area_name}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Detail Panel */}
                  {selected && (
                    <div className="lg:col-span-8 space-y-6">
                      {/* Action Banner for Unclaimed / Matched / Dropped */}
                      {(selected.pool_status === 'available' || selected.pool_status === 'dropped') && (
                        <div className="rounded-3xl border-2 border-brand-200 bg-brand-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="tech-label text-[10px] font-bold text-brand-700 mb-1">
                              {selected.pool_status === 'dropped'
                                ? 'Dropped Project Available'
                                : selected.is_matched_queue
                                  ? 'Matched to Your School / College or Area'
                                  : 'New Project Available'}
                            </p>
                            <p className="text-sm font-bold text-navy-900">
                              {selected.pool_status === 'dropped'
                                ? `Dropped by @${selected.dropped_by_username}${selected.dropped_reason ? ` — "${selected.dropped_reason}"` : ''}`
                                : selected.is_matched_queue
                                  ? 'Only matching sub-admin(s) can see this right now. Accept it, or Reject to pass it on.'
                                  : 'Review the brief below and accept it to move it into your private My Projects list.'}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {selected.is_matched_queue && (
                              <button
                                type="button"
                                disabled={actionBusy}
                                onClick={() => handlePassOnProject(selected)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:border-brand-400 hover:text-brand-700 disabled:opacity-60"
                              >
                                Reject / Pass On
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleAcceptProject(selected)}
                              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 disabled:opacity-60"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              Accept Project
                            </button>
                          </div>
                        </div>
                      )}

                      {isIncomingTransferForMe && (
                        <div className="rounded-3xl border-2 border-sky-300 bg-sky-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="tech-label text-[10px] font-bold text-sky-700 mb-1">Incoming Project Transfer</p>
                            <p className="text-sm font-bold text-navy-900">
                              @{selected.assigned_admin_username} wants to transfer this project to you.
                            </p>
                            {selected.transfer_note && (
                              <p className="text-xs text-slate-700 mt-1">Note: &ldquo;{selected.transfer_note}&rdquo;</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleAcceptTransfer(selected)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                            >
                              <CheckCircle2 className="h-4 w-4" /> Accept
                            </button>
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleDeclineTransfer(selected)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-rose-300 hover:text-rose-600"
                            >
                              <XCircle className="h-4 w-4" /> Decline
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Header & Client Brief */}
                      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="font-mono text-xs font-bold text-brand-700">{selected.reference_id}</span>
                              {selected.pool_status === 'claimed' && (
                                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                                  Assigned to: {selected.assigned_admin_name} (@{selected.assigned_admin_username})
                                </span>
                              )}
                              <a
                                href={`/project-status?id=${encodeURIComponent(selected.reference_id)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-brand-700"
                              >
                                Public Status <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                            <h2 className="font-display text-2xl font-extrabold text-navy-900">
                              {selected.project_title}
                            </h2>
                          </div>
                          {isMainAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteEnquiry(selected.id)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-600"
                              title="Delete project (Main Admin only)"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                          {[
                            ['Client', selected.full_name],
                            ['Email', selected.email],
                            ['Phone / WhatsApp', selected.phone],
                            ['Organization', selected.organization || '—'],
                            ['Area / Locality', selected.area_name || '—'],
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
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <p className="font-semibold text-navy-900 text-xs uppercase tracking-wider">Brief</p>
                            {isPrivileged && (
                              <button
                                type="button"
                                onClick={() => setEditingDetails((v) => !v)}
                                className="text-xs font-bold text-brand-600 hover:underline"
                              >
                                {editingDetails ? 'Cancel Edit' : 'Edit Customer & Project Details'}
                              </button>
                            )}
                          </div>
                          {!editingDetails ? (
                            <>
                              <p className="whitespace-pre-wrap leading-relaxed">{selected.description}</p>
                              <p className="mt-2 text-xs text-slate-600">
                                <strong className="text-navy-900">Expected Outcome:</strong> {selected.expected_outcome}
                              </p>
                            </>
                          ) : (
                            <div className="space-y-3 mt-3">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input type="text" value={detailDraft.fullName} onChange={(e) => setDetailDraft((d) => ({ ...d, fullName: e.target.value }))} placeholder="Client Name" className={fieldCls} />
                                <input type="email" value={detailDraft.email} onChange={(e) => setDetailDraft((d) => ({ ...d, email: e.target.value }))} placeholder="Client Email" className={fieldCls} />
                                <input type="text" value={detailDraft.phone} onChange={(e) => setDetailDraft((d) => ({ ...d, phone: e.target.value }))} placeholder="Phone / WhatsApp" className={fieldCls} />
                                <input type="text" value={detailDraft.organization} onChange={(e) => setDetailDraft((d) => ({ ...d, organization: e.target.value }))} placeholder="School / College" className={fieldCls} />
                                <input type="text" value={detailDraft.areaName} onChange={(e) => setDetailDraft((d) => ({ ...d, areaName: e.target.value }))} placeholder="Area / Locality" className={fieldCls} />
                                <input type="text" value={detailDraft.projectTitle} onChange={(e) => setDetailDraft((d) => ({ ...d, projectTitle: e.target.value }))} placeholder="Project Title" className={fieldCls} />
                                <input type="text" value={detailDraft.category} onChange={(e) => setDetailDraft((d) => ({ ...d, category: e.target.value }))} placeholder="Category" className={fieldCls} />
                                <input type="text" value={detailDraft.budgetRange} onChange={(e) => setDetailDraft((d) => ({ ...d, budgetRange: e.target.value }))} placeholder="Budget Range" className={fieldCls} />
                                <input type="text" value={detailDraft.timeline} onChange={(e) => setDetailDraft((d) => ({ ...d, timeline: e.target.value }))} placeholder="Timeline" className={fieldCls} />
                              </div>
                              <textarea rows={3} value={detailDraft.description} onChange={(e) => setDetailDraft((d) => ({ ...d, description: e.target.value }))} placeholder="Project Description" className={fieldCls} />
                              <textarea rows={2} value={detailDraft.expectedOutcome} onChange={(e) => setDetailDraft((d) => ({ ...d, expectedOutcome: e.target.value }))} placeholder="Expected Outcome" className={fieldCls} />
                              <button
                                type="button"
                                disabled={savingProject}
                                onClick={handleSaveDetails}
                                className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                              >
                                {savingProject ? 'Saving...' : 'Save Customer & Project Details'}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Stage / Progress / Notes Controls (Owner or Main Admin only) */}
                        {canModifySelected && (
                          <div className="border-t border-slate-100 pt-5 space-y-4">
                            <h3 className="font-display text-lg font-bold text-navy-900">
                              Approval & Build Stage Control
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Current Stage</label>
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
                                    <option key={st.key} value={st.key}>{st.label}</option>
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
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Est. Delivery Date</label>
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
                                Public Summary (visible to client)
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
                                Internal Private Notes (admin only)
                              </label>
                              <textarea
                                rows={2}
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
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
                        )}
                      </div>

                      {/* Drop Down & Transfer Controls (when project is claimed by me or Main Admin) */}
                      {canModifySelected && selected.pool_status === 'claimed' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Transfer to another admin */}
                          <form
                            onSubmit={handleTransferProject}
                            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft space-y-3"
                          >
                            <h3 className="font-display text-base font-bold text-navy-900 flex items-center gap-2">
                              <ArrowRightLeft className="h-4 w-4 text-brand-600" />
                              Transfer to Another Admin
                            </h3>
                            {selected.transfer_to_username ? (
                              <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs text-sky-900">
                                Pending transfer to <strong>@{selected.transfer_to_username}</strong>.
                                <button
                                  type="button"
                                  onClick={() => handleDeclineTransfer(selected)}
                                  className="block mt-2 font-bold text-rose-600 hover:underline"
                                >
                                  Cancel Transfer Request
                                </button>
                              </div>
                            ) : (
                              <>
                                <select
                                  value={transferTargetId}
                                  onChange={(e) => setTransferTargetId(e.target.value)}
                                  className={fieldCls}
                                  required
                                >
                                  <option value="">Select another admin...</option>
                                  {otherAdmins.map((a) => (
                                    <option key={a.id} value={a.id}>
                                      {a.display_name} (@{a.username}) {a.role === 'main' ? '· Main' : ''}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  value={transferNote}
                                  onChange={(e) => setTransferNote(e.target.value)}
                                  placeholder="Optional handoff note..."
                                  className={fieldCls}
                                />
                                <button
                                  type="submit"
                                  disabled={actionBusy || !transferTargetId}
                                  className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-50"
                                >
                                  Send Transfer Request
                                </button>
                              </>
                            )}
                          </form>

                          {/* Drop Down to shared pool */}
                          <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 space-y-3">
                            <h3 className="font-display text-base font-bold text-amber-950 flex items-center gap-2">
                              <ArrowDownCircle className="h-4 w-4 text-amber-700" />
                              Drop Down Project
                            </h3>
                            <p className="text-xs text-amber-900/80">
                              Can&apos;t continue right now? Drop it into the shared <strong>Dropped Down</strong> list so another admin can accept it.
                            </p>
                            <input
                              type="text"
                              value={dropReason}
                              onChange={(e) => setDropReason(e.target.value)}
                              placeholder="Reason (optional, e.g. exam week)"
                              className={fieldCls}
                            />
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={handleDropProject}
                              className="inline-flex items-center gap-2 rounded-full border border-amber-400 bg-white px-5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                            >
                              Drop to Shared List
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Public Progress Updates (only modifiable by owner / Main Admin) */}
                      {canModifySelected && (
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
                              className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                            >
                              <Plus className="h-3.5 w-3.5" /> Post Update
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
                                        · {u.author_name} · {new Date(u.created_at).toLocaleString()}
                                      </span>
                                    </p>
                                    <p className="text-slate-600 mt-0.5">{u.message}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteUpdate(u.id)}
                                    className="text-slate-400 hover:text-rose-600 shrink-0"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Bill Editor */}
                      {canModifySelected && (
                        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
                              <Receipt className="h-5 w-5 text-brand-600" /> Bill & Invoice Editor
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
                                  placeholder="Item (e.g. Arduino Uno + Sensors)"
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
                                  value={item.amount}
                                  onChange={(e) => {
                                    const next = [...billItems];
                                    next[idx] = { ...next[idx], amount: Number(e.target.value) || 0 };
                                    setBillItems(next);
                                  }}
                                  className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => setBillItems(billItems.filter((_, i) => i !== idx))}
                                  className="p-2 text-slate-400 hover:text-rose-600"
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
                              <input type="number" min={0} value={billDiscount} onChange={(e) => setBillDiscount(Number(e.target.value) || 0)} className={fieldCls} />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Paid (₹)</label>
                              <input type="number" min={0} value={billPaid} onChange={(e) => setBillPaid(Number(e.target.value) || 0)} className={fieldCls} />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Status</label>
                              <select value={billPayStatus} onChange={(e) => setBillPayStatus(e.target.value as 'unpaid' | 'partial' | 'paid')} className={fieldCls}>
                                <option value="unpaid">Unpaid</option>
                                <option value="partial">Partial</option>
                                <option value="paid">Paid</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Due Date</label>
                              <input type="date" value={billDue} onChange={(e) => setBillDue(e.target.value)} className={fieldCls} />
                            </div>
                          </div>
                          <input type="text" value={billNote} onChange={(e) => setBillNote(e.target.value)} placeholder="Payment note (e.g. 50% advance via UPI)" className={fieldCls} />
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
                              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                            >
                              {savingBill && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                              Save Bill
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Attachments (authenticated blob download!) & Email Log */}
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
                                <button
                                  key={att.id}
                                  type="button"
                                  onClick={() => handleDownloadAttachment(att)}
                                  className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  {att.original_name}
                                </button>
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

          {/* ================= TAB 2: BILLING ================= */}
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
                      <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-500">No bills yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB: SCHOOLS, COLLEGES & AREAS (MAIN ONLY) ================= */}
          {tab === 'locations' && isMainAdmin && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Areas Panel */}
              <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-navy-900 flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-brand-600" /> Areas / Localities
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Only Main Admin can add or delete areas. Customers and sub-admins are matched automatically.
                  </p>
                </div>
                <form onSubmit={handleAddArea} className="flex gap-2">
                  <input
                    type="text"
                    value={areaInput}
                    onChange={(e) => setAreaInput(e.target.value)}
                    placeholder="e.g. Anna Nagar / Vellore"
                    className={fieldCls}
                    required
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Add
                  </button>
                </form>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {areas.map((a) => (
                    <div key={a.id} className="flex items-center justify-between gap-2 rounded-xl bg-skywash-50 border border-slate-100 px-4 py-2.5 text-sm">
                      <span className="font-medium text-navy-900">{a.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteArea(a.id)}
                        className="text-slate-400 hover:text-rose-600"
                        title="Delete area"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {areas.length === 0 && <p className="text-xs text-slate-500">No areas added yet.</p>}
                </div>
              </div>

              {/* Schools & Colleges Panel */}
              <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-navy-900">
                    Schools &amp; Colleges ({institutions.length})
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Entries saved here appear in the smart searchable dropdown on the enquiry form and when creating sub-admins.
                  </p>
                </div>
                <form onSubmit={handleAddInstitution} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <select
                    value={instKindInput}
                    onChange={(e) => setInstKindInput(e.target.value as 'school' | 'college')}
                    className={`${fieldCls} sm:col-span-3`}
                  >
                    <option value="school">School</option>
                    <option value="college">College</option>
                  </select>
                  <input
                    type="text"
                    value={instNameInput}
                    onChange={(e) => setInstNameInput(e.target.value)}
                    placeholder="Full school or college name"
                    className={`${fieldCls} sm:col-span-5`}
                    required
                  />
                  <select
                    value={instAreaIdInput}
                    onChange={(e) => setInstAreaIdInput(e.target.value)}
                    className={`${fieldCls} sm:col-span-2`}
                  >
                    <option value="">Area...</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="sm:col-span-2 rounded-full bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Add
                  </button>
                </form>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {institutions.map((inst) => (
                    <div key={inst.id} className="flex items-center justify-between gap-3 rounded-xl bg-skywash-50 border border-slate-100 px-4 py-3 text-sm">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${inst.kind === 'college' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {inst.kind}
                          </span>
                          <span className="font-semibold text-navy-900 truncate">{inst.name}</span>
                        </div>
                        {inst.area_name && (
                          <span className="text-[11px] text-slate-500">{inst.area_name}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteInstitution(inst.id)}
                        className="text-slate-400 hover:text-rose-600 shrink-0"
                        title="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {institutions.length === 0 && <p className="text-xs text-slate-500">No schools or colleges added yet.</p>}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: DIRECT CONTACTS (MAIN ONLY) ================= */}
          {tab === 'contacts' && isMainAdmin && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft">
                <h2 className="font-display text-xl font-bold text-navy-900 mb-2 flex items-center gap-2">
                  <PhoneCall className="h-5 w-5 text-brand-600" /> Add Direct Contact
                </h2>
                <p className="text-xs text-slate-600 mb-5 leading-relaxed">
                  Only Main Admin can manage these numbers. Active numbers appear right after a customer&apos;s Project ID so they can call or WhatsApp directly to fast-track review.
                </p>
                <form onSubmit={handleAddContact} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Name / Label</label>
                    <input
                      type="text"
                      value={contactLabelInput}
                      onChange={(e) => setContactLabelInput(e.target.value)}
                      placeholder="e.g. Project Coordinator / Hardware Lead"
                      className={fieldCls}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={contactPhoneInput}
                      onChange={(e) => setContactPhoneInput(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className={fieldCls}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Short Note (Optional)</label>
                    <input
                      type="text"
                      value={contactNoteInput}
                      onChange={(e) => setContactNoteInput(e.target.value)}
                      placeholder="e.g. 9 AM – 9 PM · Fastest reply on WhatsApp"
                      className={fieldCls}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={contactWaInput}
                      onChange={(e) => setContactWaInput(e.target.checked)}
                      className="accent-brand-600"
                    />
                    Show one-tap WhatsApp button (pre-filled with Project ID)
                  </label>
                  <button
                    type="submit"
                    disabled={savingContact}
                    className="w-full rounded-full bg-brand-600 py-3 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700 disabled:opacity-60"
                  >
                    {savingContact ? 'Saving...' : 'Add Contact Number'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft">
                <h2 className="font-display text-xl font-bold text-navy-900 mb-4">
                  Post-Submission Contacts ({contactList.length})
                </h2>
                <div className="space-y-3">
                  {contactList.map((c) => {
                    const isEditing = editingContactId === c.id;
                    return (
                      <div key={c.id} className="rounded-2xl border border-slate-200 bg-skywash-50 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-navy-900">{c.label}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                                  c.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {c.is_active ? 'Visible' : 'Hidden'}
                              </span>
                              {c.whatsapp_enabled && (
                                <span className="rounded-full bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                  WhatsApp
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-xs font-semibold text-brand-700 mt-1">{c.phone}</p>
                            {c.note && <p className="text-[11px] text-slate-500 mt-0.5">{c.note}</p>}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => (isEditing ? setEditingContactId(null) : startEditContact(c))}
                              className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                            >
                              <Pencil className="h-3.5 w-3.5" /> {isEditing ? 'Close' : 'Edit'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleContactActive(c)}
                              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300"
                            >
                              {c.is_active ? 'Hide' : 'Show'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteContact(c.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:text-rose-600"
                              title="Delete contact"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {isEditing && (
                          <div className="border-t border-slate-200 pt-3 bg-white rounded-xl p-4 space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="text"
                                value={editContactDraft.label}
                                onChange={(e) => setEditContactDraft((d) => ({ ...d, label: e.target.value }))}
                                placeholder="Label"
                                className={fieldCls}
                              />
                              <input
                                type="tel"
                                value={editContactDraft.phone}
                                onChange={(e) => setEditContactDraft((d) => ({ ...d, phone: e.target.value }))}
                                placeholder="Phone number"
                                className={fieldCls}
                              />
                            </div>
                            <input
                              type="text"
                              value={editContactDraft.note}
                              onChange={(e) => setEditContactDraft((d) => ({ ...d, note: e.target.value }))}
                              placeholder="Optional note"
                              className={fieldCls}
                            />
                            <label className="flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editContactDraft.whatsappEnabled}
                                onChange={(e) =>
                                  setEditContactDraft((d) => ({ ...d, whatsappEnabled: e.target.checked }))
                                }
                                className="accent-brand-600"
                              />
                              Enable WhatsApp button
                            </label>
                            <button
                              type="button"
                              onClick={() => handleSaveContactEdit(c.id)}
                              className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                            >
                              Save Changes
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {contactList.length === 0 && (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      No direct contact numbers added yet. Once you add one, customers will see it right after their Project ID.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: MANAGE ADMINS (MAIN ONLY) ================= */}
          {tab === 'admins' && isMainAdmin && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft">
                <h2 className="font-display text-xl font-bold text-navy-900 mb-2 flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-brand-600" /> Create Admin Account
                </h2>
                <p className="text-xs text-slate-600 mb-5 leading-relaxed">
                  <strong>Sub-Admin:</strong> Handles matched/open projects &amp; own bills.{' '}
                  <strong>Manager Admin:</strong> Can view/edit all projects, customer details, bills &amp; logs — but cannot add/delete admins, schools, or projects.
                </p>
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Role</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { val: 'admin', label: 'Sub-Admin' },
                        { val: 'manager', label: 'Manager Admin' },
                      ].map((r) => (
                        <button
                          key={r.val}
                          type="button"
                          onClick={() => setNewAdminRole(r.val as 'admin' | 'manager')}
                          className={`rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors ${
                            newAdminRole === r.val
                              ? r.val === 'manager'
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                                : 'border-brand-600 bg-brand-50 text-brand-700'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Display Name</label>
                    <input type="text" value={newDisplayName} onChange={(e) => setNewDisplayName(e.target.value)} placeholder="e.g. Rahul" className={fieldCls} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Username</label>
                    <input type="text" value={newUsername} onChange={(e) => setNewUsername(e.target.value.toLowerCase())} placeholder="e.g. rahul_pj" className={`${fieldCls} font-mono`} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">Password (min 8 chars)</label>
                    <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={fieldCls} minLength={8} required />
                  </div>

                  {newAdminRole === 'admin' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                          Assigned Schools / Colleges ({newAdminInstIds.length} selected)
                        </label>
                        <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2 space-y-1">
                          {institutions.map((i) => {
                            const checked = newAdminInstIds.includes(i.id);
                            return (
                              <label key={i.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white cursor-pointer text-xs">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => setNewAdminInstIds((prev) => toggleId(prev, i.id))}
                                  className="rounded accent-brand-600"
                                />
                                <span className="font-mono text-[9px] uppercase text-slate-500">[{i.kind}]</span>
                                <span className="text-navy-900 truncate">{i.name}</span>
                              </label>
                            );
                          })}
                          {institutions.length === 0 && (
                            <p className="text-[11px] text-slate-500 px-2 py-1">Add schools/colleges in the &ldquo;Schools &amp; Areas&rdquo; tab first.</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                          Assigned Areas ({newAdminAreaIds.length} selected)
                        </label>
                        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5">
                          {areas.map((a) => {
                            const checked = newAdminAreaIds.includes(a.id);
                            return (
                              <button
                                key={a.id}
                                type="button"
                                onClick={() => setNewAdminAreaIds((prev) => toggleId(prev, a.id))}
                                className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                                  checked
                                    ? 'bg-brand-600 text-white border-brand-600'
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300'
                                }`}
                              >
                                {a.name}
                              </button>
                            );
                          })}
                          {areas.length === 0 && <p className="text-[11px] text-slate-500">No areas added yet.</p>}
                        </div>
                      </div>
                    </>
                  )}

                  {adminFormError && <p className="text-xs font-medium text-rose-600">{adminFormError}</p>}
                  <button type="submit" disabled={creatingAdmin} className="w-full rounded-full bg-brand-600 py-3 text-sm font-bold text-white shadow-blue-glow hover:bg-brand-700">
                    {creatingAdmin ? 'Creating...' : `Create ${newAdminRole === 'manager' ? 'Manager Admin' : 'Sub-Admin'} Login`}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft">
                <h2 className="font-display text-xl font-bold text-navy-900 mb-4">Existing Admins ({adminList.length})</h2>
                <div className="space-y-3">
                  {adminList.map((adm) => {
                    const isEditingThis = editingAdminId === adm.id;
                    const assignedInstList = adm.institutions || [];
                    const assignedAreaList = adm.areas || [];
                    return (
                      <div key={adm.id} className="rounded-2xl border border-slate-200 bg-skywash-50 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-navy-900">{adm.display_name}</span>
                              <span className="font-mono text-xs text-slate-500">@{adm.username}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                                  adm.role === 'main'
                                    ? 'bg-brand-600 text-white'
                                    : adm.role === 'manager'
                                      ? 'bg-indigo-600 text-white'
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
                            {(assignedInstList.length > 0 || assignedAreaList.length > 0) && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {assignedInstList.map((inst) => (
                                  <span key={`i-${inst.id}`} className="rounded-full bg-white border border-brand-200 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700">
                                    {inst.name}
                                  </span>
                                ))}
                                {assignedAreaList.map((area) => (
                                  <span key={`a-${area.id}`} className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                    Area: {area.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          {adm.role !== 'main' && (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => (isEditingThis ? setEditingAdminId(null) : startEditAdmin(adm))}
                                className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                              >
                                {isEditingThis ? 'Close' : 'Edit Coverage'}
                              </button>
                              <button type="button" onClick={() => handleResetPassword(adm)} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-300">
                                <KeyRound className="h-3.5 w-3.5" /> Reset
                              </button>
                              <button type="button" onClick={() => handleToggleAdmin(adm)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300">
                                {adm.is_active ? 'Disable' : 'Enable'}
                              </button>
                              <button type="button" onClick={() => handleDeleteAdmin(adm)} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:text-rose-600">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Inline Edit Coverage & Role Drawer */}
                        {isEditingThis && adm.role !== 'main' && (
                          <div className="border-t border-slate-200 pt-3 space-y-3 bg-white rounded-xl p-4">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 mb-1">Role</label>
                              <select value={editRole} onChange={(e) => setEditRole(e.target.value as 'admin' | 'manager')} className={fieldCls}>
                                <option value="admin">Sub-Admin</option>
                                <option value="manager">Manager Admin</option>
                              </select>
                            </div>
                            {editRole === 'admin' && (
                              <>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Schools / Colleges ({editInstIds.length})
                                  </label>
                                  <div className="max-h-32 overflow-y-auto rounded-lg border border-slate-200 p-2 space-y-1">
                                    {institutions.map((i) => (
                                      <label key={i.id} className="flex items-center gap-2 text-xs cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={editInstIds.includes(i.id)}
                                          onChange={() => setEditInstIds((prev) => toggleId(prev, i.id))}
                                          className="accent-brand-600"
                                        />
                                        <span className="truncate">{i.name}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Areas ({editAreaIds.length})
                                  </label>
                                  <div className="flex flex-wrap gap-1.5">
                                    {areas.map((a) => (
                                      <button
                                        key={a.id}
                                        type="button"
                                        onClick={() => setEditAreaIds((prev) => toggleId(prev, a.id))}
                                        className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                                          editAreaIds.includes(a.id)
                                            ? 'bg-brand-600 text-white border-brand-600'
                                            : 'bg-slate-50 text-slate-700 border-slate-200'
                                        }`}
                                      >
                                        {a.name}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => handleSaveAdminCoverage(adm)}
                              className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                            >
                              Save Changes
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 4: ACTIVITY LOG (MAIN & MANAGER ONLY) ================= */}
          {tab === 'activity' && isPrivileged && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
              <h2 className="font-display text-xl font-bold text-navy-900 mb-4">
                Full Team Activity Log
              </h2>
              <div className="space-y-2">
                {activityLogs.map((log) => (
                  <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-brand-700">@{log.actor_username}</span>
                      <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-600">
                        {log.action.replaceAll('_', ' ')}
                      </span>
                      <span className="font-semibold text-navy-900">{log.target}</span>
                      {log.details && <span className="text-slate-600">— {log.details}</span>}
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">{new Date(log.created_at).toLocaleString()}</span>
                  </div>
                ))}
                {activityLogs.length === 0 && <p className="text-sm text-slate-500 py-6 text-center">No activity logged yet.</p>}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
