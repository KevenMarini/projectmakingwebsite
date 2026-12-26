import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as store from './store.js';
import {
  clearSessionCookie,
  getSessionFromReq,
  hashPassword,
  requireAdmin,
  requireMainAdmin,
  requireMainOrManager,
  seedMainAdminIfNeeded,
  setSessionCookie,
  signSession,
  verifyPasswordHash,
} from './auth.js';
import { isMailerConfigured, sendEnquiryNotifications } from './mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');

const app = express();
const PORT = Number(process.env.PORT || 4000);
const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  'http://localhost:5173,https://itzprojectjr.vercel.app,https://projectmakingwebsitetest.vercel.app'
)
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.set('trust proxy', 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// File upload rules — memoryStorage cleanly feeds either Supabase Storage or local disk
const ALLOWED_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.svg', '.pdf', '.zip', '.txt',
  '.ino', '.c', '.h', '.cpp', '.py', '.json', '.csv',
  '.kicad_pcb', '.kicad_sch', '.gbr', '.ger',
]);

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB per file

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 5 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`File type "${ext || 'unknown'}" is not permitted.`));
    }
    return cb(null, true);
  },
});

function sanitizeHttpUrl(raw = '') {
  const trimmed = cleanText(raw, 500);
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this IP. Please try again in a few minutes.' },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait before trying again.' },
});

const STAGE_PROGRESS_DEFAULT = {
  submitted: 5,
  under_review: 15,
  approved: 30,
  in_progress: 55,
  testing: 80,
  ready: 95,
  delivered: 100,
  on_hold: 30,
  rejected: 0,
};
const VALID_STATUSES = new Set(Object.keys(STAGE_PROGRESS_DEFAULT));
const VALID_PAYMENT_STATUSES = new Set(['unpaid', 'partial', 'paid']);

function cleanText(value, maxLen = 4000) {
  return String(value ?? '').trim().slice(0, maxLen);
}

function generateReferenceId() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `PJ-${year}-${suffix}`;
}

function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `INV-${year}-${suffix}`;
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ============================================================================
// Public Endpoints
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'projectjr-api',
    database: store.getEngineName(),
    permanentStorage: store.useSupabase,
    mailerConfigured: isMailerConfigured(),
    timestamp: new Date().toISOString(),
  });
});

app.get(
  '/api/public/status',
  wrap(async (_req, res) => {
    const total = await store.countEnquiries();
    res.json({
      openForCollaborations: true,
      enquiriesLogged: total,
      serviceCategories: 4,
      workflowStages: 6,
    });
  })
);

// Public catalog of Main-Admin-managed Schools, Colleges & Areas (zero private data)
app.get(
  '/api/public/catalog',
  wrap(async (_req, res) => {
    const [areas, institutions] = await Promise.all([
      store.listAreas(),
      store.listInstitutions(),
    ]);
    res.json({ areas, institutions });
  })
);

function formatPublicContact(admin) {
  if (!admin) return null;
  return {
    name: admin.display_name || admin.username || '',
    email: admin.email || '',
    phone: admin.phone || '',
    free_hours: admin.free_hours || '',
  };
}

function getEffectiveManager(row, activeManagers) {
  if (!row || !Array.isArray(activeManagers) || activeManagers.length === 0) return null;
  if (row.assigned_manager_id) {
    const exact = activeManagers.find((m) => Number(m.id) === Number(row.assigned_manager_id));
    if (exact) return exact;
  }
  // Consistent cyclic fallback for older enquiries submitted before managers were assigned
  return activeManagers[Math.abs(Number(row.id || 0)) % activeManagers.length] || null;
}

async function pickNextManager() {
  const managers = await store.listActiveManagers();
  if (!managers.length) return null;
  const lastId = await store.getLastAssignedManagerId();
  const lastIdx = lastId ? managers.findIndex((m) => Number(m.id) === Number(lastId)) : -1;
  return managers[(lastIdx + 1) % managers.length] || managers[0];
}

app.get(
  '/api/enquiries/track/:referenceId',
  wrap(async (req, res) => {
    const ref = cleanText(req.params.referenceId, 32).toUpperCase();
    if (!/^(PJ|NX)-\d{4}-[A-Z0-9]{4,8}$/.test(ref)) {
      return res.status(400).json({ error: 'Please enter a valid Project ID (e.g. PJ-2026-A1B2C).' });
    }

    const row = await store.findEnquiryByRef(ref);
    if (!row) {
      return res.status(404).json({ error: 'No project found with that ID. Double-check your reference number.' });
    }

    const [updates, bill, activeManagers, assignedAdmin] = await Promise.all([
      store.listUpdatesForEnquiry(row.id),
      store.getBillForEnquiry(row.id),
      store.listActiveManagers(),
      row.pool_status === 'claimed' && row.assigned_admin_id
        ? store.findAdminById(row.assigned_admin_id)
        : Promise.resolve(null),
    ]);

    const effectiveManager = getEffectiveManager(row, activeManagers);
    const personInCharge =
      row.pool_status === 'claimed'
        ? assignedAdmin
          ? formatPublicContact(assignedAdmin)
          : row.assigned_admin_name
            ? { name: row.assigned_admin_name, email: '', phone: '', free_hours: '' }
            : null
        : null;

    return res.json({
      enquiry: {
        reference_id: row.reference_id,
        category: row.category,
        project_title: row.project_title,
        project_type: row.project_type,
        status: row.status,
        progress_percent: Number(row.progress_percent ?? STAGE_PROGRESS_DEFAULT[row.status] ?? 5),
        estimated_delivery: row.estimated_delivery || '',
        public_summary: row.public_summary || '',
        assigned_admin_name: row.pool_status === 'claimed' ? row.assigned_admin_name || '' : '',
        person_in_charge: personInCharge,
        assigned_manager: formatPublicContact(effectiveManager),
        budget_range: row.budget_range,
        timeline: row.timeline,
        created_at: row.created_at,
        updated_at: row.updated_at,
      },
      updates,
      bill,
    });
  })
);

app.post('/api/enquiries', enquiryLimiter, (req, res) => {
  upload.array('attachments', 5)(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: 'Each file must be 2 MB or smaller. For larger files, paste a Google Drive link below instead.',
        });
      }
      return res.status(400).json({ error: uploadErr.message || 'Attachment upload failed.' });
    }

    const files = Array.isArray(req.files) ? req.files : [];

    try {
      const body = req.body || {};
      const parsedDriveLink = sanitizeHttpUrl(body.driveLink);
      const payload = {
        category: cleanText(body.category, 120),
        project_title: cleanText(body.projectTitle, 160),
        description: cleanText(body.description, 4000),
        expected_outcome: cleanText(body.expectedOutcome, 2500),
        has_existing_assets: cleanText(body.hasExistingAssets || 'no', 40),
        project_type: cleanText(body.projectType, 80),
        scope_type: cleanText(body.scopeType, 120),
        components_needed: cleanText(body.componentsNeeded, 80) || 'not_applicable',
        physical_delivery: cleanText(body.physicalDelivery, 80) || 'not_applicable',
        preferred_tech: cleanText(body.preferredTech, 500),
        budget_range: cleanText(body.budgetRange, 80),
        timeline: cleanText(body.timeline, 80),
        full_name: cleanText(body.fullName, 120),
        email: cleanText(body.email, 180).toLowerCase(),
        phone: cleanText(body.phone, 40),
        organization: cleanText(body.organization, 160),
        institution_kind: cleanText(body.institutionKind, 20),
        institution_id: body.institutionId ? Number(body.institutionId) || null : null,
        area_id: body.areaId ? Number(body.areaId) || null : null,
        area_name: cleanText(body.areaName, 120),
        drive_link: parsedDriveLink || '',
      };

      const errors = {};
      if (parsedDriveLink === null) {
        errors.driveLink = 'Please enter a valid link starting with https:// or http://';
      }
      if (!payload.category) errors.category = 'Please select a project category.';
      if (payload.project_title.length < 3) errors.projectTitle = 'Please provide a descriptive project title.';
      if (payload.description.length < 15) errors.description = 'Please describe your project idea (at least 15 characters).';
      if (payload.expected_outcome.length < 5) errors.expectedOutcome = 'Please explain what the final product should do.';
      if (!payload.project_type) errors.projectType = 'Select whether this is hardware, digital, or hybrid.';
      if (!payload.scope_type) errors.scopeType = 'Select the scope of development needed.';
      if (!payload.budget_range) errors.budgetRange = 'Please choose an estimated budget range.';
      if (!payload.timeline) errors.timeline = 'Please choose a preferred timeline.';
      if (payload.full_name.length < 2) errors.fullName = 'Please enter your full name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) errors.email = 'Please enter a valid email address.';
      if (payload.phone.length < 7) errors.phone = 'Please enter a valid phone or WhatsApp number.';

      if (Object.keys(errors).length > 0) {
        return res.status(400).json({ error: 'Validation failed.', fields: errors });
      }

      const now = new Date().toISOString();
      let referenceId = generateReferenceId();
      for (let i = 0; i < 5; i += 1) {
        if (!(await store.enquiryRefExists(referenceId))) break;
        referenceId = generateReferenceId();
      }

      const nextManager = await pickNextManager();

      const saved = await store.createEnquiry({
        reference_id: referenceId,
        ...payload,
        status: 'submitted',
        progress_percent: 5,
        pool_status: 'available',
        assigned_manager_id: nextManager ? nextManager.id : null,
        assigned_manager_username: nextManager ? nextManager.username : '',
        assigned_manager_name: nextManager ? nextManager.display_name : '',
        public_summary: 'Your enquiry has been received and is queued for feasibility review.',
        created_at: now,
        updated_at: now,
      });

      await store.addProjectUpdate({
        enquiryId: saved.id,
        stage: 'submitted',
        title: 'Project Enquiry Submitted',
        message: 'We received your project brief and assigned your unique Project ID.',
        authorName: 'ProjectJr System',
        createdAt: now,
      });

      for (const file of files) {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const storedName = `${crypto.randomUUID()}${ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin'}`;
        await store.saveAttachmentRecord({
          enquiryId: saved.id,
          originalName: cleanText(path.basename(file.originalname || 'attachment'), 200),
          storedName,
          mimeType: cleanText(file.mimetype || 'application/octet-stream', 120),
          sizeBytes: Number(file.size || file.buffer.length),
          buffer: file.buffer,
          createdAt: now,
        });
      }

      const notifications = await sendEnquiryNotifications(saved, files.length);

      return res.status(201).json({
        success: true,
        referenceId,
        submittedAt: now,
        attachmentsSaved: files.length,
        emailStatus: notifications,
        assignedManager: formatPublicContact(nextManager),
      });
    } catch (err) {
      console.error('Failed to process enquiry:', err);
      return res.status(500).json({ error: 'Unable to save enquiry right now. Please try again.' });
    }
  });
});

// ============================================================================
// Admin Authentication Endpoints
// ============================================================================

app.get(
  '/api/admin/session',
  wrap(async (req, res) => {
    const session = await getSessionFromReq(req);
    if (!session) {
      return res.json({ authenticated: false, mailerConfigured: isMailerConfigured() });
    }
    return res.json({
      authenticated: true,
      user: {
        id: session.uid,
        username: session.sub,
        displayName: session.name,
        role: session.role,
      },
      mailerConfigured: isMailerConfigured(),
    });
  })
);

app.post(
  '/api/admin/login',
  loginLimiter,
  wrap(async (req, res) => {
    const username = cleanText(req.body?.username, 80).toLowerCase();
    const password = String(req.body?.password ?? '');

    const admin = await store.findAdminByUsername(username);
    if (!admin || !admin.is_active || !verifyPasswordHash(password, admin.password_hash)) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    await store.updateAdmin(admin.id, { lastLoginAt: new Date().toISOString() });
    const sessionToken = signSession(admin);
    setSessionCookie(res, sessionToken);

    await store.logActivity({
      actorUsername: admin.username,
      actorRole: admin.role,
      action: 'admin_login',
      target: admin.username,
      details: 'Signed into admin portal',
    });

    return res.json({
      authenticated: true,
      token: sessionToken,
      user: {
        id: admin.id,
        username: admin.username,
        displayName: admin.display_name,
        role: admin.role,
      },
      mailerConfigured: isMailerConfigured(),
    });
  })
);

app.post('/api/admin/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

// ============================================================================
// Admin Project, Progress & Billing Endpoints (Main Admin + Regular Admin)
// ============================================================================

// ============================================================================
// Ownership Helper — Sub-admins can ONLY view/edit projects they own or unclaimed
// Main Admin can view/edit everything!
// ============================================================================

function isPrivilegedRole(role) {
  return role === 'main' || role === 'manager';
}

function normMatch(str = '') {
  return String(str).toLowerCase().replace(/[^a-z0-9]/g, '').trim();
}

function getRejectedUsernames(row) {
  return String(row.passed_on_by || '')
    .split(',')
    .map((u) => u.trim().toLowerCase())
    .filter(Boolean);
}

function doesAdminMatchInstitution(admin, enquiry) {
  if (!admin || !enquiry || isPrivilegedRole(admin.role)) return false;
  const adminInsts = Array.isArray(admin.institutions) ? admin.institutions : [];
  for (const inst of adminInsts) {
    if (enquiry.institution_id && Number(inst.id) === Number(enquiry.institution_id)) return true;
    if (enquiry.organization && inst.name && normMatch(inst.name) === normMatch(enquiry.organization)) return true;
  }
  if (adminInsts.length === 0 && admin.institution_id && enquiry.institution_id && Number(admin.institution_id) === Number(enquiry.institution_id)) {
    return true;
  }
  return false;
}

function doesAdminMatchArea(admin, enquiry) {
  if (!admin || !enquiry || isPrivilegedRole(admin.role)) return false;
  const adminAreas = Array.isArray(admin.areas) ? admin.areas : [];
  for (const area of adminAreas) {
    if (enquiry.area_id && Number(area.id) === Number(enquiry.area_id)) return true;
    if (enquiry.area_name && area.name && normMatch(area.name) === normMatch(enquiry.area_name)) return true;
  }
  if (adminAreas.length === 0 && admin.area_id && enquiry.area_id && Number(admin.area_id) === Number(enquiry.area_id)) {
    return true;
  }
  return false;
}

/**
 * SIMULTANEOUS STRICT MATCHING:
 *   Finds ALL active sub-admins who match EITHER:
 *     - the enquiry's School / College (by ID or normalized name), OR
 *     - the enquiry's Area / Locality (by ID or normalized name).
 *   Both sets are shown AT THE SAME TIME in "For You (Matched)".
 *   Stays hidden from "All Available" until EVERY matching sub-admin rejects it.
 */
function computeMatchState(row, subAdmins, extraRejected = []) {
  const rejectedSet = new Set([...getRejectedUsernames(row), ...extraRejected.map((u) => String(u).toLowerCase())]);
  const isUnrejected = (a) => !rejectedSet.has(String(a.username || '').toLowerCase());

  const instMatches = subAdmins.filter((a) => doesAdminMatchInstitution(a, row));
  const areaMatches = subAdmins.filter((a) => doesAdminMatchArea(a, row));

  const activeInstMatches = instMatches.filter(isUnrejected);
  const activeAreaMatches = areaMatches.filter(isUnrejected);

  // Deduplicated union of BOTH school/college matches AND area matches simultaneously
  const unionMap = new Map();
  for (const a of activeInstMatches) unionMap.set(Number(a.id), a);
  for (const a of activeAreaMatches) unionMap.set(Number(a.id), a);
  const activeMatchedAdmins = Array.from(unionMap.values());

  const ps = getPoolStatus(row);
  const passedOn = Boolean(row.passed_on);

  if (ps !== 'available' || passedOn || activeMatchedAdmins.length === 0) {
    return {
      ps,
      matchTier: '',
      activeMatchedAdmins: [],
      isRestrictedToMatched: false,
      activeInstMatches,
      activeAreaMatches,
    };
  }

  const hasInst = activeInstMatches.length > 0;
  const hasArea = activeAreaMatches.length > 0;
  const matchTier = hasInst && hasArea ? 'both' : hasInst ? 'institution' : 'area';

  return {
    ps,
    matchTier,
    activeMatchedAdmins,
    isRestrictedToMatched: true,
    activeInstMatches,
    activeAreaMatches,
  };
}

function getPoolStatus(row) {
  return row.pool_status || (row.assigned_admin_id ? 'claimed' : 'available');
}

function canAdminAccessProject(admin, project) {
  if (!admin || !project) return false;
  if (isPrivilegedRole(admin.role)) return true;
  const pool = getPoolStatus(project);
  if (pool === 'claimed') {
    return Number(project.assigned_admin_id) === Number(admin.uid);
  }
  return true;
}

function canAdminModifyProject(admin, project) {
  if (!admin || !project) return false;
  if (isPrivilegedRole(admin.role)) return true;
  return getPoolStatus(project) === 'claimed' && Number(project.assigned_admin_id) === Number(admin.uid);
}

// Safe active admin directory (for Transfer dropdown — NO passwords or admin mgmt!)
app.get(
  '/api/admin/directory',
  requireAdmin,
  wrap(async (_req, res) => {
    const admins = await store.listActiveAdminDirectory();
    res.json({ admins });
  })
);

app.get(
  '/api/admin/enquiries',
  requireAdmin,
  wrap(async (req, res) => {
    const isPrivileged = isPrivilegedRole(req.admin.role);
    const rawView = cleanText(req.query.view, 32) || (isPrivileged ? 'all_master' : 'matched');
    const rawStatus = cleanText(req.query.status, 32);
    const statusFilter = rawStatus && VALID_STATUSES.has(rawStatus) ? rawStatus : '';

    const [allRows, activeAdmins] = await Promise.all([
      store.listEnquiries(statusFilter),
      store.listActiveAdminDirectory(),
    ]);
    const myUid = Number(req.admin.uid);
    const subAdmins = activeAdmins.filter((a) => !isPrivilegedRole(a.role));
    const activeManagers = activeAdmins.filter((a) => a.role === 'manager');

    const annotate = (row) => {
      const state = computeMatchState(row, subAdmins);
      const myMatchedInst =
        !isPrivileged &&
        state.isRestrictedToMatched &&
        state.activeInstMatches.some((a) => Number(a.id) === myUid);
      const myMatchedArea =
        !isPrivileged &&
        state.isRestrictedToMatched &&
        state.activeAreaMatches.some((a) => Number(a.id) === myUid);
      const matchedToMe = myMatchedInst || myMatchedArea;
      const myMatchTier =
        myMatchedInst && myMatchedArea
          ? 'both'
          : myMatchedInst
            ? 'institution'
            : myMatchedArea
              ? 'area'
              : '';
      const matchedAdminDetails = state.activeMatchedAdmins.map((a) => {
        const hitInst = state.activeInstMatches.some((x) => Number(x.id) === Number(a.id));
        const hitArea = state.activeAreaMatches.some((x) => Number(x.id) === Number(a.id));
        const via = hitInst && hitArea ? 'School/College & Area' : hitInst ? 'School/College' : 'Area';
        return `${a.display_name} (@${a.username} — ${via})`;
      });
      const effectiveMgr = getEffectiveManager(row, activeManagers);
      const assignedToMyManager = Boolean(effectiveMgr && Number(effectiveMgr.id) === myUid);
      return {
        row,
        ps: state.ps,
        matchTier: state.matchTier,
        myMatchTier,
        matchedAdminDetails,
        isRestrictedToMatched: state.isRestrictedToMatched,
        matchedToMe,
        effectiveMgr,
        assignedToMyManager,
      };
    };

    const annotated = allRows.map(annotate);

    const poolCounts = {
      matched: 0,
      available: 0,
      dropped: 0,
      mine: 0,
      transfers: 0,
      manager_assigned: 0,
      all_master: allRows.length,
    };
    for (const a of annotated) {
      if (isPrivileged ? a.isRestrictedToMatched : a.matchedToMe) poolCounts.matched += 1;
      if (a.ps === 'available' && (isPrivileged || !a.isRestrictedToMatched)) poolCounts.available += 1;
      if (a.ps === 'dropped') poolCounts.dropped += 1;
      if (a.ps === 'claimed' && Number(a.row.assigned_admin_id) === myUid) poolCounts.mine += 1;
      if (Number(a.row.transfer_to_admin_id) === myUid) poolCounts.transfers += 1;
      if (a.assignedToMyManager) poolCounts.manager_assigned += 1;
    }

    const filtered = annotated.filter(({ row, ps, isRestrictedToMatched, matchedToMe, assignedToMyManager }) => {
      const isMine = ps === 'claimed' && Number(row.assigned_admin_id) === myUid;
      const isIncomingTransfer = Number(row.transfer_to_admin_id) === myUid;

      if (rawView === 'matched') return isPrivileged ? isRestrictedToMatched : matchedToMe;
      if (rawView === 'available') return ps === 'available' && (isPrivileged || !isRestrictedToMatched);
      if (rawView === 'dropped') return ps === 'dropped';
      if (rawView === 'mine') return isMine;
      if (rawView === 'transfers') return isIncomingTransfer;
      if (rawView === 'manager_assigned') return assignedToMyManager;
      return isPrivileged ? true : matchedToMe || (ps === 'available' && !isRestrictedToMatched) || ps === 'dropped' || isMine || isIncomingTransfer;
    });

    const enriched = await Promise.all(
      filtered.map(async ({ row, ps, matchTier, myMatchTier, matchedAdminDetails, isRestrictedToMatched, effectiveMgr }) => {
        const [attachments, emailLogs, updates, bill] = await Promise.all([
          store.listAttachmentsForEnquiry(row.id),
          store.listEmailLogsForEnquiry(row.id),
          store.listUpdatesForEnquiry(row.id),
          store.getBillForEnquiry(row.id),
        ]);
        return {
          ...row,
          pool_status: ps,
          match_tier: isPrivileged ? matchTier : myMatchTier || matchTier,
          my_match_tier: myMatchTier,
          matched_admin_names: matchedAdminDetails,
          is_matched_queue: isRestrictedToMatched,
          assigned_manager_display: effectiveMgr ? `${effectiveMgr.display_name} (@${effectiveMgr.username})` : '',
          attachments,
          emailLogs,
          updates,
          bill,
        };
      })
    );

    const statusCounts = { total: filtered.length };
    for (const s of VALID_STATUSES) statusCounts[s] = 0;
    for (const { row } of filtered) {
      if (row.status in statusCounts) statusCounts[row.status] += 1;
    }

    res.json({
      enquiries: enriched,
      counts: statusCounts,
      poolCounts,
      mailerConfigured: isMailerConfigured(),
    });
  })
);

// Reject / Pass On a matched project.
// Stays hidden from All Available until EVERY matching sub-admin has rejected it.
app.post(
  '/api/admin/enquiries/:id/pass-on',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const project = await store.findEnquiryById(id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (getPoolStatus(project) !== 'available') {
      return res.status(400).json({ error: 'Only unclaimed projects can be rejected/passed on.' });
    }

    const activeAdmins = await store.listActiveAdminDirectory();
    const subAdmins = activeAdmins.filter((a) => !isPrivilegedRole(a.role));
    const beforeState = computeMatchState(project, subAdmins);
    const isPrivileged = isPrivilegedRole(req.admin.role);
    const myUsername = String(req.admin.sub || '').toLowerCase();

    if (!isPrivileged && beforeState.isRestrictedToMatched) {
      const isMatchedCaller = beforeState.activeMatchedAdmins.some(
        (a) => String(a.username || '').toLowerCase() === myUsername
      );
      if (!isMatchedCaller) {
        return res.status(403).json({
          error: 'Only the currently matched sub-admin(s) can reject or pass on this project right now.',
        });
      }
    }

    const rejectedSet = new Set(getRejectedUsernames(project));
    rejectedSet.add(myUsername);

    const afterState = computeMatchState(project, subAdmins, [myUsername]);
    const openToAll = isPrivileged || !afterState.isRestrictedToMatched;

    const now = new Date().toISOString();
    await store.updateEnquiry(id, {
      passed_on: openToAll,
      passed_on_by: Array.from(rejectedSet).join(','),
      updated_at: now,
    });

    const nextTier = openToAll ? 'all' : afterState.matchTier;
    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: openToAll ? 'pass_on_to_all' : 'reject_matched_project',
      target: project.reference_id,
      details: openToAll
        ? 'All matched sub-admins rejected — now open in All Available'
        : `Rejected; still reserved for ${afterState.activeMatchedAdmins.length} matching sub-admin(s)`,
    });

    return res.json({
      ok: true,
      openToAll,
      nextTier,
      remainingMatched: openToAll ? 0 : afterState.activeMatchedAdmins.length,
    });
  })
);

// Accept an unclaimed or dropped project into this admin's My Projects list
app.post(
  '/api/admin/enquiries/:id/accept',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const project = await store.findEnquiryById(id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    const ps = getPoolStatus(project);
    if (ps === 'claimed' && Number(project.assigned_admin_id) !== Number(req.admin.uid)) {
      return res.status(409).json({
        error: `This project was already accepted by ${project.assigned_admin_name || project.assigned_admin_username || 'another admin'}.`,
      });
    }

    if (ps === 'available' && !isPrivilegedRole(req.admin.role) && !Boolean(project.passed_on)) {
      const activeAdmins = await store.listActiveAdminDirectory();
      const subAdmins = activeAdmins.filter((a) => !isPrivilegedRole(a.role));
      const state = computeMatchState(project, subAdmins);
      if (
        state.isRestrictedToMatched &&
        !state.activeMatchedAdmins.some((a) => Number(a.id) === Number(req.admin.uid))
      ) {
        return res.status(403).json({
          error: 'This project is currently reserved for matching sub-admin(s) until they reject it.',
        });
      }
    }

    const now = new Date().toISOString();
    await store.updateEnquiry(id, {
      pool_status: 'claimed',
      assigned_admin_id: req.admin.uid,
      assigned_admin_username: req.admin.sub,
      assigned_admin_name: req.admin.name,
      assigned_at: now,
      dropped_by_username: '',
      dropped_reason: '',
      transfer_to_admin_id: null,
      transfer_to_username: '',
      transfer_to_name: '',
      transfer_note: '',
      updated_at: now,
    });

    // Auto-post public notification shown on /project-status
    await store.addProjectUpdate({
      enquiryId: id,
      stage: project.status === 'submitted' ? 'under_review' : project.status,
      title: 'Project Accepted',
      message: `${req.admin.name} has accepted your project and will handle it from here.`,
      authorName: req.admin.name,
      createdAt: now,
    });

    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: ps === 'dropped' ? 'accept_dropped_project' : 'accept_project',
      target: project.reference_id,
      details: `${req.admin.name} accepted project`,
    });

    return res.json({ ok: true });
  })
);

// Drop a claimed project back into the Dropped Down pool so another admin can take it
app.post(
  '/api/admin/enquiries/:id/drop',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const project = await store.findEnquiryById(id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (!canAdminModifyProject(req.admin, project)) {
      return res.status(403).json({ error: 'You can only drop a project assigned to you.' });
    }

    const reason = cleanText(req.body?.reason, 300);
    const now = new Date().toISOString();
    await store.updateEnquiry(id, {
      pool_status: 'dropped',
      assigned_admin_id: null,
      assigned_admin_username: '',
      assigned_admin_name: '',
      dropped_by_username: req.admin.sub,
      dropped_reason: reason,
      transfer_to_admin_id: null,
      transfer_to_username: '',
      transfer_to_name: '',
      transfer_note: '',
      updated_at: now,
    });

    await store.addProjectUpdate({
      enquiryId: id,
      stage: project.status,
      title: 'Returned to Team Queue',
      message: 'Your project was passed back to our team queue so another builder can continue it.',
      authorName: 'ProjectJr System',
      createdAt: now,
    });

    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'drop_project',
      target: project.reference_id,
      details: reason || 'Moved to Dropped Down pool',
    });

    return res.json({ ok: true });
  })
);

// Request transfer of a claimed project to another active admin
app.post(
  '/api/admin/enquiries/:id/transfer',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const targetAdminId = Number(req.body?.targetAdminId);
    const note = cleanText(req.body?.note, 300);

    const project = await store.findEnquiryById(id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (!canAdminModifyProject(req.admin, project)) {
      return res.status(403).json({ error: 'You can only transfer a project assigned to you.' });
    }

    const targetAdmin = await store.findAdminById(targetAdminId);
    if (!targetAdmin || !targetAdmin.is_active) {
      return res.status(404).json({ error: 'Selected admin account is not available.' });
    }
    if (Number(targetAdmin.id) === Number(project.assigned_admin_id)) {
      return res.status(400).json({ error: 'This project is already assigned to that admin.' });
    }

    const now = new Date().toISOString();
    await store.updateEnquiry(id, {
      transfer_to_admin_id: targetAdmin.id,
      transfer_to_username: targetAdmin.username,
      transfer_to_name: targetAdmin.display_name,
      transfer_note: note,
      updated_at: now,
    });

    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'request_transfer',
      target: project.reference_id,
      details: `To @${targetAdmin.username}${note ? ` — ${note}` : ''}`,
    });

    return res.json({ ok: true });
  })
);

// Accept an incoming transfer request
app.post(
  '/api/admin/enquiries/:id/accept-transfer',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const project = await store.findEnquiryById(id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    if (Number(project.transfer_to_admin_id) !== Number(req.admin.uid) && req.admin.role !== 'main') {
      return res.status(403).json({ error: 'No pending transfer addressed to you.' });
    }

    const prevOwner = project.assigned_admin_username || 'previous';
    const now = new Date().toISOString();
    await store.updateEnquiry(id, {
      pool_status: 'claimed',
      assigned_admin_id: req.admin.uid,
      assigned_admin_username: req.admin.sub,
      assigned_admin_name: req.admin.name,
      assigned_at: now,
      transfer_to_admin_id: null,
      transfer_to_username: '',
      transfer_to_name: '',
      transfer_note: '',
      updated_at: now,
    });

    // Auto-post public transfer alert shown on /project-status
    await store.addProjectUpdate({
      enquiryId: id,
      stage: project.status,
      title: 'Project Transferred',
      message: `Your project has been transferred to ${req.admin.name}.`,
      authorName: req.admin.name,
      createdAt: now,
    });

    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'accept_transfer',
      target: project.reference_id,
      details: `Transferred from @${prevOwner} to @${req.admin.sub}`,
    });

    return res.json({ ok: true });
  })
);

// Decline an incoming transfer request (or cancel outgoing transfer)
app.post(
  '/api/admin/enquiries/:id/decline-transfer',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const project = await store.findEnquiryById(id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    const allowed =
      req.admin.role === 'main' ||
      Number(project.transfer_to_admin_id) === Number(req.admin.uid) ||
      Number(project.assigned_admin_id) === Number(req.admin.uid);
    if (!allowed) {
      return res.status(403).json({ error: 'Not allowed to decline/cancel this transfer.' });
    }

    await store.updateEnquiry(id, {
      transfer_to_admin_id: null,
      transfer_to_username: '',
      transfer_to_name: '',
      transfer_note: '',
      updated_at: new Date().toISOString(),
    });

    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'decline_transfer',
      target: project.reference_id,
      details: 'Transfer request cleared',
    });

    return res.json({ ok: true });
  })
);

app.patch(
  '/api/admin/enquiries/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid enquiry ID.' });

    const existing = await store.findEnquiryById(id);
    if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });
    if (!canAdminModifyProject(req.admin, existing)) {
      return res.status(403).json({ error: 'Accept this project first or ask its assigned admin to transfer it.' });
    }

    const nextStatus = req.body?.status !== undefined ? cleanText(req.body.status, 32) : existing.status;
    if (!VALID_STATUSES.has(nextStatus)) return res.status(400).json({ error: 'Invalid stage/status value.' });

    let nextProgress = existing.progress_percent;
    if (req.body?.progressPercent !== undefined) {
      nextProgress = Math.max(0, Math.min(100, Number(req.body.progressPercent) || 0));
    } else if (nextStatus !== existing.status) {
      nextProgress = STAGE_PROGRESS_DEFAULT[nextStatus] ?? existing.progress_percent;
    }

    const isPrivileged = isPrivilegedRole(req.admin.role);
    const hasDetailEdits =
      req.body?.fullName !== undefined ||
      req.body?.email !== undefined ||
      req.body?.phone !== undefined ||
      req.body?.organization !== undefined ||
      req.body?.areaName !== undefined ||
      req.body?.projectTitle !== undefined ||
      req.body?.description !== undefined ||
      req.body?.expectedOutcome !== undefined ||
      req.body?.category !== undefined ||
      req.body?.budgetRange !== undefined ||
      req.body?.timeline !== undefined ||
      req.body?.driveLink !== undefined;

    if (hasDetailEdits && !isPrivileged) {
      return res.status(403).json({ error: 'Only Main Admin or Manager Admin can edit customer or project details.' });
    }

    const patch = {
      status: nextStatus,
      progress_percent: nextProgress,
      estimated_delivery:
        req.body?.estimatedDelivery !== undefined
          ? cleanText(req.body.estimatedDelivery, 40)
          : existing.estimated_delivery || '',
      public_summary:
        req.body?.publicSummary !== undefined
          ? cleanText(req.body.publicSummary, 600)
          : existing.public_summary || '',
      admin_notes:
        req.body?.adminNotes !== undefined
          ? cleanText(req.body.adminNotes, 3000)
          : existing.admin_notes || '',
      updated_at: new Date().toISOString(),
    };

    if (isPrivileged) {
      if (req.body?.fullName !== undefined) patch.full_name = cleanText(req.body.fullName, 120);
      if (req.body?.email !== undefined) patch.email = cleanText(req.body.email, 180).toLowerCase();
      if (req.body?.phone !== undefined) patch.phone = cleanText(req.body.phone, 40);
      if (req.body?.organization !== undefined) patch.organization = cleanText(req.body.organization, 160);
      if (req.body?.institutionKind !== undefined) patch.institution_kind = cleanText(req.body.institutionKind, 20);
      if (req.body?.areaName !== undefined) patch.area_name = cleanText(req.body.areaName, 120);
      if (req.body?.projectTitle !== undefined) patch.project_title = cleanText(req.body.projectTitle, 160);
      if (req.body?.category !== undefined) patch.category = cleanText(req.body.category, 120);
      if (req.body?.description !== undefined) patch.description = cleanText(req.body.description, 4000);
      if (req.body?.expectedOutcome !== undefined) patch.expected_outcome = cleanText(req.body.expectedOutcome, 2500);
      if (req.body?.budgetRange !== undefined) patch.budget_range = cleanText(req.body.budgetRange, 80);
      if (req.body?.timeline !== undefined) patch.timeline = cleanText(req.body.timeline, 80);
      if (req.body?.driveLink !== undefined) {
        const cleaned = sanitizeHttpUrl(req.body.driveLink);
        if (cleaned === null) return res.status(400).json({ error: 'Drive link must start with https:// or http://' });
        patch.drive_link = cleaned;
      }
    }

    await store.updateEnquiry(id, patch);
    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: hasDetailEdits ? 'edit_details' : 'update_project',
      target: existing.reference_id,
      details: hasDetailEdits ? 'Updated customer/project details' : `Stage: ${nextStatus} (${nextProgress}%)`,
    });

    return res.json({ ok: true, id, ...patch });
  })
);

app.post(
  '/api/admin/enquiries/:id/updates',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await store.findEnquiryById(id);
    if (!existing) return res.status(404).json({ error: 'Project not found.' });
    if (!canAdminModifyProject(req.admin, existing)) {
      return res.status(403).json({ error: 'Only the assigned admin or Main Admin can update this project.' });
    }

    const title = cleanText(req.body?.title, 120);
    const message = cleanText(req.body?.message, 1000);
    const stage = VALID_STATUSES.has(req.body?.stage) ? req.body.stage : existing.status;

    if (title.length < 2 || message.length < 3) {
      return res.status(400).json({ error: 'Please provide both a short update title and message.' });
    }

    const now = new Date().toISOString();
    const update = await store.addProjectUpdate({
      enquiryId: id,
      stage,
      title,
      message,
      authorName: req.admin.name,
      createdAt: now,
    });
    await store.updateEnquiry(id, { updated_at: now });

    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'post_update',
      target: existing.reference_id,
      details: title,
    });

    return res.status(201).json({ ok: true, update });
  })
);

app.delete(
  '/api/admin/enquiries/:id/updates/:updateId',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await store.findEnquiryById(id);
    if (!existing) return res.status(404).json({ error: 'Project not found.' });
    if (!canAdminModifyProject(req.admin, existing)) {
      return res.status(403).json({ error: 'Only the assigned admin or Main Admin can delete updates.' });
    }
    await store.deleteProjectUpdate(id, Number(req.params.updateId));
    return res.json({ ok: true });
  })
);

app.put(
  '/api/admin/enquiries/:id/bill',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await store.findEnquiryById(id);
    if (!existing) return res.status(404).json({ error: 'Project not found.' });
    if (!canAdminModifyProject(req.admin, existing)) {
      return res.status(403).json({ error: 'Only the assigned admin or Main Admin can update this project.' });
    }

    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    const items = rawItems
      .slice(0, 25)
      .map((item) => ({
        label: cleanText(item?.label, 120),
        amount: Math.max(0, Number(item?.amount) || 0),
      }))
      .filter((item) => item.label.length > 0);

    const discountAmount = Math.max(0, Number(req.body?.discountAmount) || 0);
    const subtotal = items.reduce((s, i) => s + i.amount, 0);
    const totalAmount = Math.max(0, subtotal - discountAmount);
    const amountPaid = Math.max(0, Math.min(totalAmount, Number(req.body?.amountPaid) || 0));

    let paymentStatus = cleanText(req.body?.paymentStatus, 20);
    if (!VALID_PAYMENT_STATUSES.has(paymentStatus)) {
      paymentStatus = amountPaid >= totalAmount && totalAmount > 0 ? 'paid' : amountPaid > 0 ? 'partial' : 'unpaid';
    }
    const now = new Date().toISOString();

    const bill = await store.upsertBill({
      enquiryId: id,
      invoiceNumber: generateInvoiceNumber(),
      items,
      discountAmount,
      totalAmount,
      amountPaid,
      paymentStatus,
      paymentNote: cleanText(req.body?.paymentNote, 300),
      dueDate: cleanText(req.body?.dueDate, 40),
      updatedBy: req.admin.sub,
      updatedAt: now,
    });
    await store.updateEnquiry(id, { updated_at: now });

    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'update_bill',
      target: existing.reference_id,
      details: `${bill.invoice_number} · Total ₹${totalAmount} · Paid ₹${amountPaid} (${paymentStatus})`,
    });

    return res.json({ ok: true, bill });
  })
);

app.get(
  '/api/admin/billing',
  requireAdmin,
  wrap(async (req, res) => {
    const allBills = await store.listAllBillsWithProjects();
    // Sub-admins see bills only for projects they own; Main Admin & Manager see ALL bills
    let bills = allBills;
    if (!isPrivilegedRole(req.admin.role)) {
      const mine = await store.listEnquiries('');
      const myIds = new Set(
        mine
          .filter((e) => getPoolStatus(e) === 'claimed' && Number(e.assigned_admin_id) === Number(req.admin.uid))
          .map((e) => Number(e.id))
      );
      bills = allBills.filter((b) => myIds.has(Number(b.enquiry_id)));
    }
    const totals = bills.reduce(
      (acc, b) => {
        acc.billed += b.total_amount;
        acc.collected += b.amount_paid;
        acc.pending += b.balance_due;
        return acc;
      },
      { billed: 0, collected: 0, pending: 0 }
    );
    res.json({ bills, totals });
  })
);

// STRICTLY Main Admin & Manager Admin ONLY — Sub-admins CANNOT view logs!
app.get(
  '/api/admin/activity',
  requireMainOrManager,
  wrap(async (_req, res) => {
    const logs = await store.listActivityLogs(150);
    res.json({ logs });
  })
);

// STRICTLY MAIN ADMIN ONLY — sub-admins can NEVER delete projects!
app.delete(
  '/api/admin/enquiries/:id',
  requireMainAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid enquiry ID.' });

    const existing = await store.findEnquiryById(id);
    if (!existing) return res.status(404).json({ error: 'Project not found.' });
    await store.deleteEnquiry(id);
    if (existing) {
      await store.logActivity({
        actorUsername: req.admin.sub,
        actorRole: req.admin.role,
        action: 'delete_project',
        target: existing.reference_id,
        details: 'Deleted project enquiry and attachments',
      });
    }
    return res.json({ ok: true, deletedId: id });
  })
);

app.get(
  '/api/admin/files/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid attachment ID.' });

    const record = await store.findAttachmentById(id);
    if (!record) return res.status(404).json({ error: 'Attachment not found.' });

    const parent = await store.findEnquiryById(record.enquiry_id);
    if (!canAdminAccessProject(req.admin, parent)) {
      return res.status(403).json({ error: 'Access denied: project is assigned to another admin.' });
    }

    const buffer = await store.downloadStoredFile(record.stored_name);
    if (!buffer) return res.status(404).json({ error: 'File no longer available in storage.' });

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', record.mime_type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${record.original_name.replaceAll('"', '')}"`);
    return res.send(buffer);
  })
);

// ============================================================================
// MAIN ADMIN ONLY — Manage Admin Accounts (403 for regular admins!)
// ============================================================================

app.get(
  '/api/admin/users',
  requireMainAdmin,
  wrap(async (_req, res) => {
    const admins = await store.listAdmins();
    res.json({ admins });
  })
);

app.post(
  '/api/admin/users',
  requireMainAdmin,
  wrap(async (req, res) => {
    const username = cleanText(req.body?.username, 40).toLowerCase();
    const displayName = cleanText(req.body?.displayName, 80);
    const password = String(req.body?.password ?? '');

    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
      return res.status(400).json({ error: 'Username must be 3–32 characters (letters, numbers, ., _, -).' });
    }
    if (displayName.length < 2) return res.status(400).json({ error: 'Please enter a display name.' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters long.' });

    if (await store.findAdminByUsername(username)) {
      return res.status(409).json({ error: 'That username already exists.' });
    }

    const role = req.body?.role === 'manager' ? 'manager' : 'admin';
    const phone = cleanText(req.body?.phone, 32);
    const email = cleanText(req.body?.email, 180).toLowerCase();
    const freeHours = cleanText(req.body?.freeHours, 160);
    const institutions = Array.isArray(req.body?.institutions)
      ? req.body.institutions
          .filter((i) => i && i.name)
          .map((i) => ({ id: Number(i.id), kind: cleanText(i.kind, 20), name: cleanText(i.name, 160) }))
      : [];
    const areas = Array.isArray(req.body?.areas)
      ? req.body.areas
          .filter((a) => a && a.name)
          .map((a) => ({ id: Number(a.id), name: cleanText(a.name, 120) }))
      : [];

    const admin = await store.createAdmin({
      username,
      displayName,
      passwordHash: hashPassword(password),
      role,
      phone,
      email,
      freeHours,
      createdBy: req.admin.sub,
      institutions,
      areas,
    });

    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'create_admin',
      target: username,
      details: `Created ${role} account for ${displayName}`,
    });

    return res.status(201).json({ ok: true, admin });
  })
);

app.patch(
  '/api/admin/users/:id',
  requireMainAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const target = await store.findAdminById(id);
    if (!target) return res.status(404).json({ error: 'Admin account not found.' });

    if (target.id === req.admin.uid && req.body?.isActive === false) {
      return res.status(400).json({ error: 'You cannot disable your own Main Admin account.' });
    }

    const patch = {};
    if (req.body?.isActive !== undefined) {
      patch.isActive = Boolean(req.body.isActive);
      await store.logActivity({
        actorUsername: req.admin.sub,
        actorRole: req.admin.role,
        action: patch.isActive ? 'enable_admin' : 'disable_admin',
        target: target.username,
      });
    }

    if (req.body?.newPassword !== undefined) {
      const newPass = String(req.body.newPassword);
      if (newPass.length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters.' });
      patch.passwordHash = hashPassword(newPass);
      await store.logActivity({
        actorUsername: req.admin.sub,
        actorRole: req.admin.role,
        action: 'reset_admin_password',
        target: target.username,
      });
    }

    if (req.body?.role === 'admin' || req.body?.role === 'manager') {
      if (target.role !== 'main') patch.role = req.body.role;
    }
    if (req.body?.displayName !== undefined) {
      const displayName = cleanText(req.body.displayName, 80);
      if (displayName.length >= 2) patch.displayName = displayName;
    }
    if (req.body?.phone !== undefined) patch.phone = cleanText(req.body.phone, 32);
    if (req.body?.email !== undefined) patch.email = cleanText(req.body.email, 180).toLowerCase();
    if (req.body?.freeHours !== undefined) patch.freeHours = cleanText(req.body.freeHours, 160);
    if (Array.isArray(req.body?.institutions)) {
      patch.institutions = req.body.institutions
        .filter((i) => i && i.name)
        .map((i) => ({ id: Number(i.id), kind: cleanText(i.kind, 20), name: cleanText(i.name, 160) }));
      await store.logActivity({
        actorUsername: req.admin.sub,
        actorRole: req.admin.role,
        action: 'update_admin_coverage',
        target: target.username,
        details: `Updated schools/colleges (${patch.institutions.length})`,
      });
    }
    if (Array.isArray(req.body?.areas)) {
      patch.areas = req.body.areas
        .filter((a) => a && a.name)
        .map((a) => ({ id: Number(a.id), name: cleanText(a.name, 120) }));
      await store.logActivity({
        actorUsername: req.admin.sub,
        actorRole: req.admin.role,
        action: 'update_admin_coverage',
        target: target.username,
        details: `Updated areas (${patch.areas.length})`,
      });
    }

    if (Object.keys(patch).length > 0) {
      await store.updateAdmin(id, patch);
    }

    return res.json({ ok: true });
  })
);

// MAIN ADMIN ONLY — Areas & Schools/Colleges Management
app.post(
  '/api/admin/areas',
  requireMainAdmin,
  wrap(async (req, res) => {
    const name = cleanText(req.body?.name, 100);
    if (name.length < 2) return res.status(400).json({ error: 'Enter a valid area name.' });
    const area = await store.createArea(name);
    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'add_area',
      target: name,
    });
    return res.status(201).json({ ok: true, area });
  })
);

app.delete(
  '/api/admin/areas/:id',
  requireMainAdmin,
  wrap(async (req, res) => {
    await store.deleteArea(Number(req.params.id));
    return res.json({ ok: true });
  })
);

app.post(
  '/api/admin/institutions',
  requireMainAdmin,
  wrap(async (req, res) => {
    const kind = cleanText(req.body?.kind, 20).toLowerCase();
    const name = cleanText(req.body?.name, 160);
    const areaId = req.body?.areaId ? Number(req.body.areaId) || null : null;
    const areaName = cleanText(req.body?.areaName, 100);
    if (kind !== 'school' && kind !== 'college') {
      return res.status(400).json({ error: 'Type must be school or college.' });
    }
    if (name.length < 2) return res.status(400).json({ error: 'Enter a valid school or college name.' });
    const institution = await store.createInstitution({ kind, name, areaId, areaName });
    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'add_institution',
      target: name,
      details: `${kind}${areaName ? ` · ${areaName}` : ''}`,
    });
    return res.status(201).json({ ok: true, institution });
  })
);

app.delete(
  '/api/admin/institutions/:id',
  requireMainAdmin,
  wrap(async (req, res) => {
    await store.deleteInstitution(Number(req.params.id));
    return res.json({ ok: true });
  })
);

app.delete(
  '/api/admin/users/:id',
  requireMainAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const target = await store.findAdminById(id);
    if (!target) return res.status(404).json({ error: 'Admin account not found.' });
    if (target.id === req.admin.uid) return res.status(400).json({ error: 'You cannot delete your own account.' });
    if (target.role === 'main') return res.status(400).json({ error: 'Main Admin accounts cannot be deleted here.' });

    await store.deleteAdmin(id);
    await store.logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'delete_admin',
      target: target.username,
      details: `Deleted admin ${target.display_name}`,
    });

    return res.json({ ok: true });
  })
);

// ============================================================================
// Production Static Frontend Hosting (if dist/ exists)
// ============================================================================
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function start() {
  const seedInfo = await seedMainAdminIfNeeded();
  app.listen(PORT, () => {
    console.log(`ProjectJr API running on http://localhost:${PORT}`);
    console.log(`Database Engine: ${store.getEngineName().toUpperCase()} (${store.useSupabase ? 'PERMANENT CLOUD' : 'LOCAL DEV SQLITE'})`);
    console.log(`SMTP Mailer: ${isMailerConfigured() ? 'CONFIGURED' : 'NOT CONFIGURED (emails logged)'}`);
    if (seedInfo.seeded) {
      console.log(`Seeded Main Admin -> username="${seedInfo.username}" password="${seedInfo.password}"`);
    }
  });
}

start().catch((err) => {
  console.error('Failed to start ProjectJr API:', err);
  process.exit(1);
});
