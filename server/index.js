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
import db from './db.js';
import {
  clearSessionCookie,
  getAdminCredentials,
  parseCookies,
  requireAdmin,
  setSessionCookie,
  signSession,
  verifyPassword,
  verifySession,
} from './auth.js';
import { isMailerConfigured, sendEnquiryNotifications } from './mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, 'uploads');
const distDir = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();
const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN?.trim() || 'http://localhost:5173';

app.set('trust proxy', 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'same-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin === CORS_ORIGIN || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// File upload rules (strict whitelist + random UUID filename)
const ALLOWED_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.svg',
  '.pdf',
  '.zip',
  '.txt',
  '.ino',
  '.c',
  '.h',
  '.cpp',
  '.py',
  '.json',
  '.csv',
  '.kicad_pcb',
  '.kicad_sch',
  '.gbr',
  '.ger',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per file
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`File type "${ext || 'unknown'}" is not permitted.`));
    }
    return cb(null, true);
  },
});

// Rate limiters
const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this IP. Please try again in a few minutes.' },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait before trying again.' },
});

// Helpers
const VALID_STATUSES = new Set(['new', 'reviewing', 'quoted', 'in_progress', 'completed', 'archived']);

function cleanText(value, maxLen = 4000) {
  return String(value ?? '').trim().slice(0, maxLen);
}

function generateReferenceId() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `PJ-${year}-${suffix}`;
}

function removeUploadedFiles(files = []) {
  for (const file of files) {
    try {
      if (file?.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch {
      // ignore cleanup error
    }
  }
}

// ============================================================================
// Public Endpoints
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'nexlab-api',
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

// Public reference tracker (returns non-sensitive status info only)
app.get('/api/enquiries/track/:referenceId', (req, res) => {
  const ref = cleanText(req.params.referenceId, 32).toUpperCase();
  if (!/^(PJ|NX)-\d{4}-[A-Z0-9]{4,8}$/.test(ref)) {
    return res.status(400).json({ error: 'Please enter a valid reference ID (e.g. PJ-2026-A1B2C).' });
  }

  const row = db
    .prepare(
      `SELECT reference_id, category, project_title, status, budget_range, timeline, created_at, updated_at
       FROM enquiries WHERE reference_id = ?`
    )
    .get(ref);

  if (!row) {
    return res.status(404).json({ error: 'No enquiry found with that reference ID.' });
  }

  return res.json({ enquiry: row });
});

// Submit new multi-step project enquiry
app.post('/api/enquiries', enquiryLimiter, (req, res) => {
  upload.array('attachments', 5)(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({
        error: uploadErr.message || 'Attachment upload failed.',
      });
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

      // Server-side validation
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
      // Ensure uniqueness on rare collision
      for (let i = 0; i < 5; i += 1) {
        const exists = db.prepare(`SELECT 1 FROM enquiries WHERE reference_id = ?`).get(referenceId);
        if (!exists) break;
        referenceId = generateReferenceId();
      }

      const insertEnquiry = db.prepare(`
        INSERT INTO enquiries (
          reference_id, category, project_title, description, expected_outcome,
          has_existing_assets, project_type, scope_type, components_needed,
          physical_delivery, preferred_tech, budget_range, timeline,
          full_name, email, phone, organization, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
      `);

      const result = insertEnquiry.run(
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
        now,
        now
      );

      const enquiryId = Number(result.lastInsertRowid);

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
// Admin Authentication & Dashboard Endpoints
// ============================================================================

app.get('/api/admin/session', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const session = verifySession(cookies.nexlab_session);
  const creds = getAdminCredentials();
  if (!session) {
    return res.json({
      authenticated: false,
      usingDefaultPassword: creds.usingDefaultPassword,
      mailerConfigured: isMailerConfigured(),
    });
  }
  return res.json({
    authenticated: true,
    username: session.sub,
    usingDefaultPassword: creds.usingDefaultPassword,
    mailerConfigured: isMailerConfigured(),
  });
});

app.post('/api/admin/login', loginLimiter, (req, res) => {
  const username = cleanText(req.body?.username, 80);
  const password = String(req.body?.password ?? '');
  const creds = getAdminCredentials();

  if (username !== creds.username || !verifyPassword(password, creds.password)) {
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  const token = signSession(username);
  setSessionCookie(res, token);
  return res.json({
    authenticated: true,
    username,
    usingDefaultPassword: creds.usingDefaultPassword,
    mailerConfigured: isMailerConfigured(),
  });
});

app.post('/api/admin/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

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

  const enriched = rows.map((row) => ({
    ...row,
    attachments: attachmentStmt.all(row.id),
    emailLogs: logStmt.all(row.id),
  }));

  const statsRows = db
    .prepare(`SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status`)
    .all();
  const counts = { total: 0, new: 0, reviewing: 0, quoted: 0, in_progress: 0, completed: 0, archived: 0 };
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
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid enquiry ID.' });
  }

  const existing = db.prepare(`SELECT id, status, admin_notes FROM enquiries WHERE id = ?`).get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Enquiry not found.' });
  }

  const nextStatus = req.body?.status !== undefined ? cleanText(req.body.status, 32) : existing.status;
  const nextNotes = req.body?.adminNotes !== undefined ? cleanText(req.body.adminNotes, 3000) : existing.admin_notes;

  if (!VALID_STATUSES.has(nextStatus)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const updatedAt = new Date().toISOString();
  db.prepare(`UPDATE enquiries SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?`).run(
    nextStatus,
    nextNotes,
    updatedAt,
    id
  );

  return res.json({ ok: true, id, status: nextStatus, admin_notes: nextNotes, updated_at: updatedAt });
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid enquiry ID.' });
  }

  const files = db.prepare(`SELECT stored_name FROM attachments WHERE enquiry_id = ?`).all(id);
  for (const file of files) {
    const safePath = path.resolve(uploadsDir, path.basename(file.stored_name));
    if (safePath.startsWith(uploadsDir) && fs.existsSync(safePath)) {
      try {
        fs.unlinkSync(safePath);
      } catch {
        // ignore file unlink error
      }
    }
  }

  db.prepare(`DELETE FROM enquiries WHERE id = ?`).run(id);
  return res.json({ ok: true, deletedId: id });
});

// Secure authenticated attachment download
app.get('/api/admin/files/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid attachment ID.' });
  }

  const record = db.prepare(`SELECT * FROM attachments WHERE id = ?`).get(id);
  if (!record) {
    return res.status(404).json({ error: 'Attachment not found.' });
  }

  const resolvedPath = path.resolve(uploadsDir, path.basename(record.stored_name));
  if (!resolvedPath.startsWith(uploadsDir) || !fs.existsSync(resolvedPath)) {
    return res.status(404).json({ error: 'File no longer available on disk.' });
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.download(resolvedPath, record.original_name);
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
  const creds = getAdminCredentials();
  console.log(`NEXLAB API running on http://localhost:${PORT}`);
  console.log(`Database: SQLite (server/data/nexlab.db)`);
  console.log(`SMTP Mailer: ${isMailerConfigured() ? 'CONFIGURED' : 'NOT CONFIGURED (emails logged to SQLite)'}`);
  if (creds.usingDefaultPassword) {
    console.log(`Admin login: username="${creds.username}" password="${creds.password}" (local dev default — set ADMIN_PASSWORD in .env!)`);
  }
});
