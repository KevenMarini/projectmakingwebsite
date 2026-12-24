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
import db, { logActivity } from './db.js';
import {
  clearSessionCookie,
  getSessionFromReq,
  hashPassword,
  requireAdmin,
  requireMainAdmin,
  seedMainAdminIfNeeded,
  setSessionCookie,
  signSession,
  verifyPasswordHash,
} from './auth.js';
import { isMailerConfigured, sendEnquiryNotifications } from './mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, 'uploads');
const distDir = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Seed initial Main Admin on first run
const seedInfo = seedMainAdminIfNeeded();

const app = express();
const PORT = Number(process.env.PORT || 4000);
const allowedOrigins = (
  process.env.CORS_ORIGIN || 'http://localhost:5173,https://projectmakingwebsitetest.vercel.app'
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
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// File upload rules (strict allowlist + random UUID filename)
const ALLOWED_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.svg', '.pdf', '.zip', '.txt',
  '.ino', '.c', '.h', '.cpp', '.py', '.json', '.csv',
  '.kicad_pcb', '.kicad_sch', '.gbr', '.ger',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `${crypto.randomUUID()}${ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin'}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`File type "${ext || 'unknown'}" is not permitted.`));
    }
    return cb(null, true);
  },
});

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

// Lifecycle stages & default progress %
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

function removeUploadedFiles(files = []) {
  for (const file of files) {
    try {
      if (file?.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
    } catch {
      // ignore cleanup error
    }
  }
}

function formatBillRow(row) {
  if (!row) return null;
  let items = [];
  try {
    const parsed = JSON.parse(row.items_json || '[]');
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    items = [];
  }
  const subtotal = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const discount = Number(row.discount_amount || 0);
  const total = Math.max(0, Number(row.total_amount ?? subtotal - discount));
  const paid = Math.max(0, Number(row.amount_paid || 0));
  const balance = Math.max(0, total - paid);
  return {
    id: row.id,
    enquiry_id: row.enquiry_id,
    invoice_number: row.invoice_number,
    items,
    subtotal,
    discount_amount: discount,
    total_amount: total,
    amount_paid: paid,
    balance_due: balance,
    payment_status: row.payment_status,
    payment_note: row.payment_note || '',
    due_date: row.due_date || '',
    updated_by: row.updated_by || '',
    updated_at: row.updated_at,
  };
}

// ============================================================================
// Public Endpoints
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'projectjr-api',
    database: 'sqlite',
    mailerConfigured: isMailerConfigured(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/public/status', (_req, res) => {
  const row = db.prepare(`SELECT COUNT(*) AS total FROM enquiries`).get();
  res.json({
    openForCollaborations: true,
    enquiriesLogged: Number(row?.total || 0),
    serviceCategories: 4,
    workflowStages: 6,
  });
});

/**
 * Public Project Status Portal endpoint.
 * NEVER leaks private email, phone, or internal admin_notes!
 */
app.get('/api/enquiries/track/:referenceId', (req, res) => {
  const ref = cleanText(req.params.referenceId, 32).toUpperCase();
  if (!/^(PJ|NX)-\d{4}-[A-Z0-9]{4,8}$/.test(ref)) {
    return res.status(400).json({ error: 'Please enter a valid Project ID (e.g. PJ-2026-A1B2C).' });
  }

  const row = db
    .prepare(
      `SELECT id, reference_id, category, project_title, project_type, status,
              progress_percent, estimated_delivery, public_summary,
              budget_range, timeline, created_at, updated_at
       FROM enquiries WHERE reference_id = ?`
    )
    .get(ref);

  if (!row) {
    return res.status(404).json({ error: 'No project found with that ID. Double-check your reference number.' });
  }

  const updates = db
    .prepare(
      `SELECT id, stage, title, message, author_name, created_at
       FROM project_updates WHERE enquiry_id = ? ORDER BY created_at DESC`
    )
    .all(row.id);

  const billRow = db.prepare(`SELECT * FROM project_bills WHERE enquiry_id = ?`).get(row.id);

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
      budget_range: row.budget_range,
      timeline: row.timeline,
      created_at: row.created_at,
      updated_at: row.updated_at,
    },
    updates,
    bill: formatBillRow(billRow),
  });
});

// Submit new multi-step project enquiry
app.post('/api/enquiries', enquiryLimiter, (req, res) => {
  upload.array('attachments', 5)(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ error: uploadErr.message || 'Attachment upload failed.' });
    }

    const files = Array.isArray(req.files) ? req.files : [];

    try {
      const body = req.body || {};
      const payload = {
        category: cleanText(body.category, 120),
        project_title: cleanText(body.projectTitle, 160),
        description: cleanText(body.description, 4000),
        expected_outcome: cleanText(body.expectedOutcome, 2500),
        has_existing_assets: cleanText(body.hasExistingAssets || 'no', 40),
        project_type: cleanText(body.projectType, 80),
        scope_type: cleanText(body.scopeType, 120),
        components_needed: cleanText(body.componentsNeeded, 80),
        physical_delivery: cleanText(body.physicalDelivery, 80),
        preferred_tech: cleanText(body.preferredTech, 500),
        budget_range: cleanText(body.budgetRange, 80),
        timeline: cleanText(body.timeline, 80),
        full_name: cleanText(body.fullName, 120),
        email: cleanText(body.email, 180).toLowerCase(),
        phone: cleanText(body.phone, 40),
        organization: cleanText(body.organization, 160),
      };

      const errors = {};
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
        removeUploadedFiles(files);
        return res.status(400).json({ error: 'Validation failed.', fields: errors });
      }

      const now = new Date().toISOString();
      let referenceId = generateReferenceId();
      for (let i = 0; i < 5; i += 1) {
        const exists = db.prepare(`SELECT 1 FROM enquiries WHERE reference_id = ?`).get(referenceId);
        if (!exists) break;
        referenceId = generateReferenceId();
      }

      const result = db
        .prepare(`
          INSERT INTO enquiries (
            reference_id, category, project_title, description, expected_outcome,
            has_existing_assets, project_type, scope_type, components_needed,
            physical_delivery, preferred_tech, budget_range, timeline,
            full_name, email, phone, organization,
            status, progress_percent, public_summary, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', 5, ?, ?, ?)
        `)
        .run(
          referenceId,
          payload.category,
          payload.project_title,
          payload.description,
          payload.expected_outcome,
          payload.has_existing_assets,
          payload.project_type,
          payload.scope_type,
          payload.components_needed || 'not_applicable',
          payload.physical_delivery || 'not_applicable',
          payload.preferred_tech,
          payload.budget_range,
          payload.timeline,
          payload.full_name,
          payload.email,
          payload.phone,
          payload.organization,
          'Your enquiry has been received and is queued for feasibility review.',
          now,
          now
        );

      const enquiryId = Number(result.lastInsertRowid);

      // Seed initial public timeline milestone
      db.prepare(`
        INSERT INTO project_updates (enquiry_id, stage, title, message, author_name, created_at)
        VALUES (?, 'submitted', 'Project Enquiry Submitted', 'We received your project brief and assigned your unique Project ID.', 'ProjectJr System', ?)
      `).run(enquiryId, now);

      if (files.length > 0) {
        const insertAttachment = db.prepare(`
          INSERT INTO attachments (enquiry_id, original_name, stored_name, mime_type, size_bytes, created_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        for (const file of files) {
          insertAttachment.run(
            enquiryId,
            cleanText(path.basename(file.originalname || 'attachment'), 200),
            file.filename,
            cleanText(file.mimetype || 'application/octet-stream', 120),
            Number(file.size || 0),
            now
          );
        }
      }

      const savedEnquiry = { id: enquiryId, reference_id: referenceId, ...payload };
      const notifications = await sendEnquiryNotifications(savedEnquiry, files.length);

      return res.status(201).json({
        success: true,
        referenceId,
        submittedAt: now,
        attachmentsSaved: files.length,
        emailStatus: notifications,
      });
    } catch (err) {
      removeUploadedFiles(files);
      console.error('Failed to process enquiry:', err);
      return res.status(500).json({ error: 'Unable to save enquiry right now. Please try again.' });
    }
  });
});

// ============================================================================
// Admin Authentication Endpoints
// ============================================================================

app.get('/api/admin/session', (req, res) => {
  const session = getSessionFromReq(req);
  if (!session) {
    return res.json({
      authenticated: false,
      mailerConfigured: isMailerConfigured(),
    });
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
});

app.post('/api/admin/login', loginLimiter, (req, res) => {
  const username = cleanText(req.body?.username, 80).toLowerCase();
  const password = String(req.body?.password ?? '');

  const admin = db.prepare(`SELECT * FROM admins WHERE username = ?`).get(username);
  if (!admin || !admin.is_active || !verifyPasswordHash(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  db.prepare(`UPDATE admins SET last_login_at = ? WHERE id = ?`).run(new Date().toISOString(), admin.id);
  const token = signSession(admin);
  setSessionCookie(res, token);

  logActivity({
    actorUsername: admin.username,
    actorRole: admin.role,
    action: 'admin_login',
    target: admin.username,
    details: 'Signed into admin portal',
  });

  return res.json({
    authenticated: true,
    user: {
      id: admin.id,
      username: admin.username,
      displayName: admin.display_name,
      role: admin.role,
    },
    mailerConfigured: isMailerConfigured(),
  });
});

app.post('/api/admin/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

// ============================================================================
// Admin Project, Progress & Billing Endpoints (Main Admin + Regular Admin)
// ============================================================================

app.get('/api/admin/enquiries', requireAdmin, (req, res) => {
  const statusFilter = cleanText(req.query.status, 32);
  let rows;
  if (statusFilter && VALID_STATUSES.has(statusFilter)) {
    rows = db.prepare(`SELECT * FROM enquiries WHERE status = ? ORDER BY created_at DESC`).all(statusFilter);
  } else {
    rows = db.prepare(`SELECT * FROM enquiries ORDER BY created_at DESC`).all();
  }

  const attachmentStmt = db.prepare(
    `SELECT id, enquiry_id, original_name, mime_type, size_bytes, created_at FROM attachments WHERE enquiry_id = ?`
  );
  const logStmt = db.prepare(
    `SELECT id, recipient, email_type, subject, status, error_message, created_at FROM email_logs WHERE enquiry_id = ? ORDER BY created_at DESC`
  );
  const updatesStmt = db.prepare(
    `SELECT id, stage, title, message, author_name, created_at FROM project_updates WHERE enquiry_id = ? ORDER BY created_at DESC`
  );
  const billStmt = db.prepare(`SELECT * FROM project_bills WHERE enquiry_id = ?`);

  const enriched = rows.map((row) => ({
    ...row,
    attachments: attachmentStmt.all(row.id),
    emailLogs: logStmt.all(row.id),
    updates: updatesStmt.all(row.id),
    bill: formatBillRow(billStmt.get(row.id)),
  }));

  const statsRows = db.prepare(`SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status`).all();
  const counts = { total: 0 };
  for (const s of VALID_STATUSES) counts[s] = 0;
  for (const r of statsRows) {
    if (r.status in counts) counts[r.status] = Number(r.count);
    counts.total += Number(r.count);
  }

  res.json({
    enquiries: enriched,
    counts,
    mailerConfigured: isMailerConfigured(),
  });
});

app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid enquiry ID.' });

  const existing = db.prepare(`SELECT * FROM enquiries WHERE id = ?`).get(id);
  if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });

  const nextStatus = req.body?.status !== undefined ? cleanText(req.body.status, 32) : existing.status;
  if (!VALID_STATUSES.has(nextStatus)) return res.status(400).json({ error: 'Invalid stage/status value.' });

  let nextProgress = existing.progress_percent;
  if (req.body?.progressPercent !== undefined) {
    nextProgress = Math.max(0, Math.min(100, Number(req.body.progressPercent) || 0));
  } else if (nextStatus !== existing.status) {
    nextProgress = STAGE_PROGRESS_DEFAULT[nextStatus] ?? existing.progress_percent;
  }

  const nextEst =
    req.body?.estimatedDelivery !== undefined
      ? cleanText(req.body.estimatedDelivery, 40)
      : existing.estimated_delivery || '';
  const nextSummary =
    req.body?.publicSummary !== undefined
      ? cleanText(req.body.publicSummary, 600)
      : existing.public_summary || '';
  const nextNotes =
    req.body?.adminNotes !== undefined
      ? cleanText(req.body.adminNotes, 3000)
      : existing.admin_notes || '';

  const updatedAt = new Date().toISOString();
  db.prepare(`
    UPDATE enquiries
    SET status = ?, progress_percent = ?, estimated_delivery = ?, public_summary = ?, admin_notes = ?, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, nextProgress, nextEst, nextSummary, nextNotes, updatedAt, id);

  logActivity({
    actorUsername: req.admin.sub,
    actorRole: req.admin.role,
    action: 'update_project',
    target: existing.reference_id,
    details: `Stage: ${nextStatus} (${nextProgress}%)`,
  });

  return res.json({
    ok: true,
    id,
    status: nextStatus,
    progress_percent: nextProgress,
    estimated_delivery: nextEst,
    public_summary: nextSummary,
    admin_notes: nextNotes,
    updated_at: updatedAt,
  });
});

// Post public milestone update visible on /project-status
app.post('/api/admin/enquiries/:id/updates', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT id, reference_id, status FROM enquiries WHERE id = ?`).get(id);
  if (!existing) return res.status(404).json({ error: 'Project not found.' });

  const title = cleanText(req.body?.title, 120);
  const message = cleanText(req.body?.message, 1000);
  const stage = VALID_STATUSES.has(req.body?.stage) ? req.body.stage : existing.status;

  if (title.length < 2 || message.length < 3) {
    return res.status(400).json({ error: 'Please provide both a short update title and message.' });
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(`
      INSERT INTO project_updates (enquiry_id, stage, title, message, author_name, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(id, stage, title, message, req.admin.name, now);

  db.prepare(`UPDATE enquiries SET updated_at = ? WHERE id = ?`).run(now, id);

  logActivity({
    actorUsername: req.admin.sub,
    actorRole: req.admin.role,
    action: 'post_update',
    target: existing.reference_id,
    details: title,
  });

  return res.status(201).json({
    ok: true,
    update: {
      id: Number(result.lastInsertRowid),
      stage,
      title,
      message,
      author_name: req.admin.name,
      created_at: now,
    },
  });
});

app.delete('/api/admin/enquiries/:id/updates/:updateId', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const updateId = Number(req.params.updateId);
  db.prepare(`DELETE FROM project_updates WHERE id = ? AND enquiry_id = ?`).run(updateId, id);
  return res.json({ ok: true });
});

// Create / update itemized Bill & Payment Status for a project
app.put('/api/admin/enquiries/:id/bill', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT id, reference_id FROM enquiries WHERE id = ?`).get(id);
  if (!existing) return res.status(404).json({ error: 'Project not found.' });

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
  const paymentNote = cleanText(req.body?.paymentNote, 300);
  const dueDate = cleanText(req.body?.dueDate, 40);
  const now = new Date().toISOString();

  const existingBill = db.prepare(`SELECT id, invoice_number FROM project_bills WHERE enquiry_id = ?`).get(id);
  let invoiceNumber = existingBill?.invoice_number || generateInvoiceNumber();

  if (existingBill) {
    db.prepare(`
      UPDATE project_bills
      SET items_json = ?, discount_amount = ?, total_amount = ?, amount_paid = ?,
          payment_status = ?, payment_note = ?, due_date = ?, updated_by = ?, updated_at = ?
      WHERE enquiry_id = ?
    `).run(
      JSON.stringify(items),
      discountAmount,
      totalAmount,
      amountPaid,
      paymentStatus,
      paymentNote,
      dueDate,
      req.admin.sub,
      now,
      id
    );
  } else {
    db.prepare(`
      INSERT INTO project_bills (
        enquiry_id, invoice_number, items_json, discount_amount, total_amount,
        amount_paid, payment_status, payment_note, due_date, updated_by, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      invoiceNumber,
      JSON.stringify(items),
      discountAmount,
      totalAmount,
      amountPaid,
      paymentStatus,
      paymentNote,
      dueDate,
      req.admin.sub,
      now
    );
  }

  db.prepare(`UPDATE enquiries SET updated_at = ? WHERE id = ?`).run(now, id);

  logActivity({
    actorUsername: req.admin.sub,
    actorRole: req.admin.role,
    action: 'update_bill',
    target: existing.reference_id,
    details: `${invoiceNumber} · Total ₹${totalAmount} · Paid ₹${amountPaid} (${paymentStatus})`,
  });

  const saved = db.prepare(`SELECT * FROM project_bills WHERE enquiry_id = ?`).get(id);
  return res.json({ ok: true, bill: formatBillRow(saved) });
});

app.get('/api/admin/billing', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT b.*, e.reference_id, e.project_title, e.full_name, e.status AS project_status
      FROM project_bills b
      JOIN enquiries e ON e.id = b.enquiry_id
      ORDER BY b.updated_at DESC
    `)
    .all();

  const bills = rows.map((r) => ({
    ...formatBillRow(r),
    reference_id: r.reference_id,
    project_title: r.project_title,
    client_name: r.full_name,
    project_status: r.project_status,
  }));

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
});

app.get('/api/admin/activity', requireAdmin, (_req, res) => {
  const logs = db.prepare(`SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100`).all();
  res.json({ logs });
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid enquiry ID.' });

  const existing = db.prepare(`SELECT reference_id FROM enquiries WHERE id = ?`).get(id);
  const files = db.prepare(`SELECT stored_name FROM attachments WHERE enquiry_id = ?`).all(id);
  for (const file of files) {
    const safePath = path.resolve(uploadsDir, path.basename(file.stored_name));
    if (safePath.startsWith(uploadsDir) && fs.existsSync(safePath)) {
      try {
        fs.unlinkSync(safePath);
      } catch {
        // ignore
      }
    }
  }

  db.prepare(`DELETE FROM enquiries WHERE id = ?`).run(id);
  if (existing) {
    logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'delete_project',
      target: existing.reference_id,
      details: 'Deleted project enquiry and attachments',
    });
  }
  return res.json({ ok: true, deletedId: id });
});

app.get('/api/admin/files/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid attachment ID.' });

  const record = db.prepare(`SELECT * FROM attachments WHERE id = ?`).get(id);
  if (!record) return res.status(404).json({ error: 'Attachment not found.' });

  const resolvedPath = path.resolve(uploadsDir, path.basename(record.stored_name));
  if (!resolvedPath.startsWith(uploadsDir) || !fs.existsSync(resolvedPath)) {
    return res.status(404).json({ error: 'File no longer available on disk.' });
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.download(resolvedPath, record.original_name);
});

// ============================================================================
// MAIN ADMIN ONLY — Manage Admin Accounts (403 for regular admins!)
// ============================================================================

app.get('/api/admin/users', requireMainAdmin, (_req, res) => {
  const admins = db
    .prepare(
      `SELECT id, username, display_name, role, is_active, created_by, created_at, last_login_at
       FROM admins ORDER BY role DESC, created_at ASC`
    )
    .all();
  res.json({ admins });
});

app.post('/api/admin/users', requireMainAdmin, (req, res) => {
  const username = cleanText(req.body?.username, 40).toLowerCase();
  const displayName = cleanText(req.body?.displayName, 80);
  const password = String(req.body?.password ?? '');

  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return res.status(400).json({ error: 'Username must be 3–32 characters (letters, numbers, ., _, -).' });
  }
  if (displayName.length < 2) {
    return res.status(400).json({ error: 'Please enter a display name.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const exists = db.prepare(`SELECT 1 FROM admins WHERE username = ?`).get(username);
  if (exists) {
    return res.status(409).json({ error: 'That username already exists.' });
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(`
      INSERT INTO admins (username, display_name, password_hash, role, is_active, created_by, created_at)
      VALUES (?, ?, ?, 'admin', 1, ?, ?)
    `)
    .run(username, displayName, hashPassword(password), req.admin.sub, now);

  logActivity({
    actorUsername: req.admin.sub,
    actorRole: req.admin.role,
    action: 'create_admin',
    target: username,
    details: `Created admin account for ${displayName}`,
  });

  return res.status(201).json({
    ok: true,
    admin: {
      id: Number(result.lastInsertRowid),
      username,
      display_name: displayName,
      role: 'admin',
      is_active: 1,
      created_by: req.admin.sub,
      created_at: now,
    },
  });
});

app.patch('/api/admin/users/:id', requireMainAdmin, (req, res) => {
  const id = Number(req.params.id);
  const target = db.prepare(`SELECT * FROM admins WHERE id = ?`).get(id);
  if (!target) return res.status(404).json({ error: 'Admin account not found.' });

  if (target.id === req.admin.uid && req.body?.isActive === false) {
    return res.status(400).json({ error: 'You cannot disable your own Main Admin account.' });
  }

  if (req.body?.isActive !== undefined) {
    db.prepare(`UPDATE admins SET is_active = ? WHERE id = ?`).run(req.body.isActive ? 1 : 0, id);
    logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: req.body.isActive ? 'enable_admin' : 'disable_admin',
      target: target.username,
    });
  }

  if (req.body?.newPassword !== undefined) {
    const newPass = String(req.body.newPassword);
    if (newPass.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }
    db.prepare(`UPDATE admins SET password_hash = ? WHERE id = ?`).run(hashPassword(newPass), id);
    logActivity({
      actorUsername: req.admin.sub,
      actorRole: req.admin.role,
      action: 'reset_admin_password',
      target: target.username,
    });
  }

  return res.json({ ok: true });
});

app.delete('/api/admin/users/:id', requireMainAdmin, (req, res) => {
  const id = Number(req.params.id);
  const target = db.prepare(`SELECT * FROM admins WHERE id = ?`).get(id);
  if (!target) return res.status(404).json({ error: 'Admin account not found.' });
  if (target.id === req.admin.uid) {
    return res.status(400).json({ error: 'You cannot delete your own account.' });
  }
  if (target.role === 'main') {
    return res.status(400).json({ error: 'Main Admin accounts cannot be deleted here.' });
  }

  db.prepare(`DELETE FROM admins WHERE id = ?`).run(id);
  logActivity({
    actorUsername: req.admin.sub,
    actorRole: req.admin.role,
    action: 'delete_admin',
    target: target.username,
    details: `Deleted admin ${target.display_name}`,
  });

  return res.json({ ok: true });
});

// ============================================================================
// Production Static Frontend Hosting (after `npm run build`)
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

app.listen(PORT, () => {
  console.log(`ProjectJr API running on http://localhost:${PORT}`);
  console.log(`Database: SQLite (server/data/nexlab.db)`);
  console.log(`SMTP Mailer: ${isMailerConfigured() ? 'CONFIGURED' : 'NOT CONFIGURED (emails logged to SQLite)'}`);
  if (seedInfo.seeded) {
    console.log(`Seeded Main Admin -> username="${seedInfo.username}" password="${seedInfo.password}"`);
    if (seedInfo.usingDefaultPassword) {
      console.log(`IMPORTANT: Override ADMIN_USERNAME, ADMIN_PASSWORD, and SESSION_SECRET in .env before deploying!`);
    }
  }
});
