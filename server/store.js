import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

function normalizeSupabaseUrl(raw = '') {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    // Strip accidental paths like /rest/v1, /storage/v1, or trailing slashes
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  }
}

const SUPABASE_URL = normalizeSupabaseUrl(process.env.SUPABASE_URL);
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
export const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'projectjr-attachments';

export const useSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

let supabase = null;
let sqliteDb = null;

if (useSupabase) {
  supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
} else {
  const mod = await import('./db.js');
  sqliteDb = mod.default;
}

export function getEngineName() {
  return useSupabase ? 'supabase' : 'sqlite';
}

function must(res, context) {
  if (res.error) {
    throw new Error(`Supabase error (${context}): ${res.error.message}`);
  }
  return res.data;
}

function normalizeBillRow(row) {
  if (!row) return null;
  let items = [];
  if (Array.isArray(row.items_json)) {
    items = row.items_json;
  } else if (typeof row.items_json === 'string') {
    try {
      const parsed = JSON.parse(row.items_json || '[]');
      if (Array.isArray(parsed)) items = parsed;
    } catch {
      items = [];
    }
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
// ADMINS (RBAC)
// ============================================================================

export async function countMainAdmins() {
  if (useSupabase) {
    const res = await supabase
      .from('admins')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'main');
    if (res.error) throw new Error(res.error.message);
    return Number(res.count || 0);
  }
  const row = sqliteDb.prepare(`SELECT COUNT(*) AS count FROM admins WHERE role = 'main'`).get();
  return Number(row?.count || 0);
}

export async function findAdminByUsername(username) {
  if (useSupabase) {
    const res = await supabase.from('admins').select('*').eq('username', username).maybeSingle();
    return must(res, 'findAdminByUsername');
  }
  return sqliteDb.prepare(`SELECT * FROM admins WHERE username = ?`).get(username) || null;
}

const ADMIN_PUBLIC_FIELDS =
  'id, username, display_name, role, is_active, created_by, created_at, last_login_at, institution_kind, institution_id, institution_name, area_id, area_name';

export async function findAdminById(id) {
  if (useSupabase) {
    const res = await supabase
      .from('admins')
      .select(ADMIN_PUBLIC_FIELDS)
      .eq('id', id)
      .maybeSingle();
    return must(res, 'findAdminById');
  }
  return sqliteDb.prepare(`SELECT ${ADMIN_PUBLIC_FIELDS} FROM admins WHERE id = ?`).get(id) || null;
}

export async function listAdmins() {
  if (useSupabase) {
    const res = await supabase
      .from('admins')
      .select(ADMIN_PUBLIC_FIELDS)
      .order('role', { ascending: false })
      .order('created_at', { ascending: true });
    return must(res, 'listAdmins') || [];
  }
  return sqliteDb
    .prepare(`SELECT ${ADMIN_PUBLIC_FIELDS} FROM admins ORDER BY role DESC, created_at ASC`)
    .all();
}

export async function listActiveAdminDirectory() {
  if (useSupabase) {
    const res = await supabase
      .from('admins')
      .select('id, username, display_name, role, institution_kind, institution_id, institution_name, area_id, area_name')
      .eq('is_active', true)
      .order('role', { ascending: false })
      .order('display_name', { ascending: true });
    return must(res, 'listActiveAdminDirectory') || [];
  }
  return sqliteDb
    .prepare(
      `SELECT id, username, display_name, role, institution_kind, institution_id, institution_name, area_id, area_name
       FROM admins WHERE is_active = 1 ORDER BY role DESC, display_name ASC`
    )
    .all();
}

export async function createAdmin({
  username,
  displayName,
  passwordHash,
  role = 'admin',
  createdBy = 'system',
  institutionKind = '',
  institutionId = null,
  institutionName = '',
  areaId = null,
  areaName = '',
}) {
  const now = new Date().toISOString();
  if (useSupabase) {
    const res = await supabase
      .from('admins')
      .insert({
        username,
        display_name: displayName,
        password_hash: passwordHash,
        role,
        is_active: true,
        created_by: createdBy,
        institution_kind: institutionKind,
        institution_id: institutionId,
        institution_name: institutionName,
        area_id: areaId,
        area_name: areaName,
        created_at: now,
      })
      .select(ADMIN_PUBLIC_FIELDS)
      .single();
    return must(res, 'createAdmin');
  }
  const result = sqliteDb
    .prepare(
      `INSERT INTO admins (
        username, display_name, password_hash, role, is_active, created_by,
        institution_kind, institution_id, institution_name, area_id, area_name, created_at
      ) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      username,
      displayName,
      passwordHash,
      role,
      createdBy,
      institutionKind,
      institutionId,
      institutionName,
      areaId,
      areaName,
      now
    );
  return {
    id: Number(result.lastInsertRowid),
    username,
    display_name: displayName,
    role,
    is_active: 1,
    created_by: createdBy,
    institution_kind: institutionKind,
    institution_id: institutionId,
    institution_name: institutionName,
    area_id: areaId,
    area_name: areaName,
    created_at: now,
  };
}

export async function updateAdmin(id, patch) {
  if (useSupabase) {
    const update = {};
    if (patch.isActive !== undefined) update.is_active = Boolean(patch.isActive);
    if (patch.passwordHash !== undefined) update.password_hash = patch.passwordHash;
    if (patch.lastLoginAt !== undefined) update.last_login_at = patch.lastLoginAt;
    if (patch.institutionKind !== undefined) update.institution_kind = patch.institutionKind;
    if (patch.institutionId !== undefined) update.institution_id = patch.institutionId;
    if (patch.institutionName !== undefined) update.institution_name = patch.institutionName;
    if (patch.areaId !== undefined) update.area_id = patch.areaId;
    if (patch.areaName !== undefined) update.area_name = patch.areaName;
    const res = await supabase.from('admins').update(update).eq('id', id);
    if (res.error) throw new Error(res.error.message);
    return;
  }
  if (patch.isActive !== undefined) sqliteDb.prepare(`UPDATE admins SET is_active = ? WHERE id = ?`).run(patch.isActive ? 1 : 0, id);
  if (patch.passwordHash !== undefined) sqliteDb.prepare(`UPDATE admins SET password_hash = ? WHERE id = ?`).run(patch.passwordHash, id);
  if (patch.lastLoginAt !== undefined) sqliteDb.prepare(`UPDATE admins SET last_login_at = ? WHERE id = ?`).run(patch.lastLoginAt, id);
  if (patch.institutionKind !== undefined) sqliteDb.prepare(`UPDATE admins SET institution_kind = ? WHERE id = ?`).run(patch.institutionKind, id);
  if (patch.institutionId !== undefined) sqliteDb.prepare(`UPDATE admins SET institution_id = ? WHERE id = ?`).run(patch.institutionId, id);
  if (patch.institutionName !== undefined) sqliteDb.prepare(`UPDATE admins SET institution_name = ? WHERE id = ?`).run(patch.institutionName, id);
  if (patch.areaId !== undefined) sqliteDb.prepare(`UPDATE admins SET area_id = ? WHERE id = ?`).run(patch.areaId, id);
  if (patch.areaName !== undefined) sqliteDb.prepare(`UPDATE admins SET area_name = ? WHERE id = ?`).run(patch.areaName, id);
}

export async function deleteAdmin(id) {
  if (useSupabase) {
    const res = await supabase.from('admins').delete().eq('id', id);
    if (res.error) throw new Error(res.error.message);
    return;
  }
  sqliteDb.prepare(`DELETE FROM admins WHERE id = ?`).run(id);
}

// ============================================================================
// ENQUIRIES
// ============================================================================

export async function countEnquiries() {
  if (useSupabase) {
    const res = await supabase.from('enquiries').select('id', { count: 'exact', head: true });
    if (res.error) throw new Error(res.error.message);
    return Number(res.count || 0);
  }
  const row = sqliteDb.prepare(`SELECT COUNT(*) AS total FROM enquiries`).get();
  return Number(row?.total || 0);
}

export async function enquiryRefExists(ref) {
  if (useSupabase) {
    const res = await supabase.from('enquiries').select('id').eq('reference_id', ref).maybeSingle();
    return Boolean(must(res, 'enquiryRefExists'));
  }
  return Boolean(sqliteDb.prepare(`SELECT 1 FROM enquiries WHERE reference_id = ?`).get(ref));
}

export async function createEnquiry(record) {
  if (useSupabase) {
    const res = await supabase.from('enquiries').insert(record).select('*').single();
    return must(res, 'createEnquiry');
  }
  const cols = Object.keys(record);
  const placeholders = cols.map(() => '?').join(', ');
  const values = cols.map((k) => record[k]);
  const result = sqliteDb
    .prepare(`INSERT INTO enquiries (${cols.join(', ')}) VALUES (${placeholders})`)
    .run(...values);
  return { id: Number(result.lastInsertRowid), ...record };
}

export async function findEnquiryByRef(ref) {
  if (useSupabase) {
    const res = await supabase.from('enquiries').select('*').eq('reference_id', ref).maybeSingle();
    return must(res, 'findEnquiryByRef');
  }
  return sqliteDb.prepare(`SELECT * FROM enquiries WHERE reference_id = ?`).get(ref) || null;
}

export async function findEnquiryById(id) {
  if (useSupabase) {
    const res = await supabase.from('enquiries').select('*').eq('id', id).maybeSingle();
    return must(res, 'findEnquiryById');
  }
  return sqliteDb.prepare(`SELECT * FROM enquiries WHERE id = ?`).get(id) || null;
}

export async function listEnquiries(statusFilter = '') {
  if (useSupabase) {
    let query = supabase.from('enquiries').select('*').order('created_at', { ascending: false });
    if (statusFilter) query = query.eq('status', statusFilter);
    return must(await query, 'listEnquiries') || [];
  }
  if (statusFilter) {
    return sqliteDb.prepare(`SELECT * FROM enquiries WHERE status = ? ORDER BY created_at DESC`).all(statusFilter);
  }
  return sqliteDb.prepare(`SELECT * FROM enquiries ORDER BY created_at DESC`).all();
}

export async function getEnquiryCounts(validStatuses) {
  const counts = { total: 0 };
  for (const s of validStatuses) counts[s] = 0;

  if (useSupabase) {
    const res = await supabase.from('enquiries').select('status');
    const rows = must(res, 'getEnquiryCounts') || [];
    for (const r of rows) {
      if (r.status in counts) counts[r.status] += 1;
      counts.total += 1;
    }
    return counts;
  }

  const rows = sqliteDb.prepare(`SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status`).all();
  for (const r of rows) {
    if (r.status in counts) counts[r.status] = Number(r.count);
    counts.total += Number(r.count);
  }
  return counts;
}

export async function updateEnquiry(id, patch) {
  if (useSupabase) {
    const res = await supabase.from('enquiries').update(patch).eq('id', id);
    if (res.error) throw new Error(res.error.message);
    return;
  }
  const cols = Object.keys(patch);
  const assignments = cols.map((c) => `${c} = ?`).join(', ');
  const values = cols.map((c) => (typeof patch[c] === 'boolean' ? (patch[c] ? 1 : 0) : patch[c]));
  sqliteDb.prepare(`UPDATE enquiries SET ${assignments} WHERE id = ?`).run(...values, id);
}

export async function deleteEnquiry(id) {
  const files = await listAttachmentsForEnquiry(id);
  for (const file of files) {
    await removeStoredFile(file.stored_name);
  }
  if (useSupabase) {
    const res = await supabase.from('enquiries').delete().eq('id', id);
    if (res.error) throw new Error(res.error.message);
    return;
  }
  sqliteDb.prepare(`DELETE FROM enquiries WHERE id = ?`).run(id);
}

// ============================================================================
// ATTACHMENTS & SECURE STORAGE (Supabase Storage Bucket or Local Disk)
// ============================================================================

export async function saveAttachmentRecord({ enquiryId, originalName, storedName, mimeType, sizeBytes, buffer, createdAt }) {
  if (useSupabase) {
    const upRes = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storedName, buffer, { contentType: mimeType, upsert: false });
    if (upRes.error) throw new Error(`Storage upload failed: ${upRes.error.message}`);

    const insRes = await supabase
      .from('attachments')
      .insert({
        enquiry_id: enquiryId,
        original_name: originalName,
        stored_name: storedName,
        mime_type: mimeType,
        size_bytes: sizeBytes,
        created_at: createdAt,
      })
      .select('id, enquiry_id, original_name, stored_name, mime_type, size_bytes, created_at')
      .single();
    return must(insRes, 'saveAttachmentRecord');
  }

  const filePath = path.join(uploadsDir, path.basename(storedName));
  fs.writeFileSync(filePath, buffer);
  const result = sqliteDb
    .prepare(
      `INSERT INTO attachments (enquiry_id, original_name, stored_name, mime_type, size_bytes, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(enquiryId, originalName, storedName, mimeType, sizeBytes, createdAt);
  return {
    id: Number(result.lastInsertRowid),
    enquiry_id: enquiryId,
    original_name: originalName,
    stored_name: storedName,
    mime_type: mimeType,
    size_bytes: sizeBytes,
    created_at: createdAt,
  };
}

export async function listAttachmentsForEnquiry(enquiryId) {
  if (useSupabase) {
    const res = await supabase
      .from('attachments')
      .select('id, enquiry_id, original_name, stored_name, mime_type, size_bytes, created_at')
      .eq('enquiry_id', enquiryId);
    return must(res, 'listAttachmentsForEnquiry') || [];
  }
  return sqliteDb
    .prepare(
      `SELECT id, enquiry_id, original_name, stored_name, mime_type, size_bytes, created_at
       FROM attachments WHERE enquiry_id = ?`
    )
    .all(enquiryId);
}

export async function findAttachmentById(id) {
  if (useSupabase) {
    const res = await supabase.from('attachments').select('*').eq('id', id).maybeSingle();
    return must(res, 'findAttachmentById');
  }
  return sqliteDb.prepare(`SELECT * FROM attachments WHERE id = ?`).get(id) || null;
}

export async function downloadStoredFile(storedName) {
  if (useSupabase) {
    const res = await supabase.storage.from(STORAGE_BUCKET).download(storedName);
    if (res.error) return null;
    const arrayBuf = await res.data.arrayBuffer();
    return Buffer.from(arrayBuf);
  }
  const safePath = path.resolve(uploadsDir, path.basename(storedName));
  if (!safePath.startsWith(uploadsDir) || !fs.existsSync(safePath)) return null;
  return fs.readFileSync(safePath);
}

export async function removeStoredFile(storedName) {
  if (useSupabase) {
    await supabase.storage.from(STORAGE_BUCKET).remove([storedName]).catch(() => {});
    return;
  }
  const safePath = path.resolve(uploadsDir, path.basename(storedName));
  if (safePath.startsWith(uploadsDir) && fs.existsSync(safePath)) {
    try {
      fs.unlinkSync(safePath);
    } catch {
      // ignore
    }
  }
}

// ============================================================================
// PUBLIC PROJECT UPDATES
// ============================================================================

export async function listUpdatesForEnquiry(enquiryId) {
  if (useSupabase) {
    const res = await supabase
      .from('project_updates')
      .select('id, stage, title, message, author_name, created_at')
      .eq('enquiry_id', enquiryId)
      .order('created_at', { ascending: false });
    return must(res, 'listUpdatesForEnquiry') || [];
  }
  return sqliteDb
    .prepare(
      `SELECT id, stage, title, message, author_name, created_at
       FROM project_updates WHERE enquiry_id = ? ORDER BY created_at DESC`
    )
    .all(enquiryId);
}

export async function addProjectUpdate({ enquiryId, stage, title, message, authorName, createdAt }) {
  if (useSupabase) {
    const res = await supabase
      .from('project_updates')
      .insert({
        enquiry_id: enquiryId,
        stage,
        title,
        message,
        author_name: authorName,
        created_at: createdAt,
      })
      .select('id, stage, title, message, author_name, created_at')
      .single();
    return must(res, 'addProjectUpdate');
  }
  const result = sqliteDb
    .prepare(
      `INSERT INTO project_updates (enquiry_id, stage, title, message, author_name, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(enquiryId, stage, title, message, authorName, createdAt);
  return {
    id: Number(result.lastInsertRowid),
    stage,
    title,
    message,
    author_name: authorName,
    created_at: createdAt,
  };
}

export async function deleteProjectUpdate(enquiryId, updateId) {
  if (useSupabase) {
    const res = await supabase
      .from('project_updates')
      .delete()
      .eq('id', updateId)
      .eq('enquiry_id', enquiryId);
    if (res.error) throw new Error(res.error.message);
    return;
  }
  sqliteDb.prepare(`DELETE FROM project_updates WHERE id = ? AND enquiry_id = ?`).run(updateId, enquiryId);
}

// ============================================================================
// BILLS / INVOICES
// ============================================================================

export async function getBillForEnquiry(enquiryId) {
  if (useSupabase) {
    const res = await supabase.from('project_bills').select('*').eq('enquiry_id', enquiryId).maybeSingle();
    return normalizeBillRow(must(res, 'getBillForEnquiry'));
  }
  const row = sqliteDb.prepare(`SELECT * FROM project_bills WHERE enquiry_id = ?`).get(enquiryId);
  return normalizeBillRow(row);
}

export async function upsertBill({
  enquiryId,
  invoiceNumber,
  items,
  discountAmount,
  totalAmount,
  amountPaid,
  paymentStatus,
  paymentNote,
  dueDate,
  updatedBy,
  updatedAt,
}) {
  if (useSupabase) {
    const existing = await getBillForEnquiry(enquiryId);
    const inv = existing?.invoice_number || invoiceNumber;
    const res = await supabase
      .from('project_bills')
      .upsert(
        {
          enquiry_id: enquiryId,
          invoice_number: inv,
          items_json: items,
          discount_amount: discountAmount,
          total_amount: totalAmount,
          amount_paid: amountPaid,
          payment_status: paymentStatus,
          payment_note: paymentNote,
          due_date: dueDate,
          updated_by: updatedBy,
          updated_at: updatedAt,
        },
        { onConflict: 'enquiry_id' }
      )
      .select('*')
      .single();
    return normalizeBillRow(must(res, 'upsertBill'));
  }

  const existing = sqliteDb.prepare(`SELECT id, invoice_number FROM project_bills WHERE enquiry_id = ?`).get(enquiryId);
  if (existing) {
    sqliteDb
      .prepare(
        `UPDATE project_bills
         SET items_json = ?, discount_amount = ?, total_amount = ?, amount_paid = ?,
             payment_status = ?, payment_note = ?, due_date = ?, updated_by = ?, updated_at = ?
         WHERE enquiry_id = ?`
      )
      .run(
        JSON.stringify(items),
        discountAmount,
        totalAmount,
        amountPaid,
        paymentStatus,
        paymentNote,
        dueDate,
        updatedBy,
        updatedAt,
        enquiryId
      );
  } else {
    sqliteDb
      .prepare(
        `INSERT INTO project_bills (
          enquiry_id, invoice_number, items_json, discount_amount, total_amount,
          amount_paid, payment_status, payment_note, due_date, updated_by, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        enquiryId,
        invoiceNumber,
        JSON.stringify(items),
        discountAmount,
        totalAmount,
        amountPaid,
        paymentStatus,
        paymentNote,
        dueDate,
        updatedBy,
        updatedAt
      );
  }
  return getBillForEnquiry(enquiryId);
}

export async function listAllBillsWithProjects() {
  if (useSupabase) {
    const res = await supabase
      .from('project_bills')
      .select('*, enquiries(reference_id, project_title, full_name, status)')
      .order('updated_at', { ascending: false });
    const rows = must(res, 'listAllBillsWithProjects') || [];
    return rows.map((r) => ({
      ...normalizeBillRow(r),
      reference_id: r.enquiries?.reference_id || '',
      project_title: r.enquiries?.project_title || '',
      client_name: r.enquiries?.full_name || '',
      project_status: r.enquiries?.status || '',
    }));
  }

  const rows = sqliteDb
    .prepare(
      `SELECT b.*, e.reference_id, e.project_title, e.full_name, e.status AS project_status
       FROM project_bills b
       JOIN enquiries e ON e.id = b.enquiry_id
       ORDER BY b.updated_at DESC`
    )
    .all();
  return rows.map((r) => ({
    ...normalizeBillRow(r),
    reference_id: r.reference_id,
    project_title: r.project_title,
    client_name: r.full_name,
    project_status: r.project_status,
  }));
}

// ============================================================================
// EMAIL & ACTIVITY LOGS
// ============================================================================

export async function addEmailLog({ enquiryId, recipient, emailType, subject, status, errorMessage = '' }) {
  const now = new Date().toISOString();
  if (useSupabase) {
    await supabase.from('email_logs').insert({
      enquiry_id: enquiryId,
      recipient,
      email_type: emailType,
      subject,
      status,
      error_message: errorMessage,
      created_at: now,
    });
    return;
  }
  sqliteDb
    .prepare(
      `INSERT INTO email_logs (enquiry_id, recipient, email_type, subject, status, error_message, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(enquiryId, recipient, emailType, subject, status, errorMessage, now);
}

export async function listEmailLogsForEnquiry(enquiryId) {
  if (useSupabase) {
    const res = await supabase
      .from('email_logs')
      .select('id, recipient, email_type, subject, status, error_message, created_at')
      .eq('enquiry_id', enquiryId)
      .order('created_at', { ascending: false });
    return must(res, 'listEmailLogsForEnquiry') || [];
  }
  return sqliteDb
    .prepare(
      `SELECT id, recipient, email_type, subject, status, error_message, created_at
       FROM email_logs WHERE enquiry_id = ? ORDER BY created_at DESC`
    )
    .all(enquiryId);
}

export async function logActivity({ actorUsername, actorRole, action, target = '', details = '' }) {
  const now = new Date().toISOString();
  if (useSupabase) {
    await supabase.from('activity_logs').insert({
      actor_username: actorUsername,
      actor_role: actorRole,
      action,
      target,
      details,
      created_at: now,
    });
    return;
  }
  sqliteDb
    .prepare(
      `INSERT INTO activity_logs (actor_username, actor_role, action, target, details, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(actorUsername, actorRole, action, target, details, now);
}

export async function listActivityLogs(limit = 100) {
  if (useSupabase) {
    const res = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    return must(res, 'listActivityLogs') || [];
  }
  return sqliteDb
    .prepare(`SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT ?`)
    .all(limit);
}

// ============================================================================
// AREAS & INSTITUTIONS (SCHOOLS / COLLEGES)
// ============================================================================

export async function listAreas() {
  if (useSupabase) {
    const res = await supabase.from('areas').select('*').order('name', { ascending: true });
    return must(res, 'listAreas') || [];
  }
  return sqliteDb.prepare(`SELECT * FROM areas ORDER BY name ASC`).all();
}

export async function createArea(name) {
  const now = new Date().toISOString();
  if (useSupabase) {
    const res = await supabase.from('areas').insert({ name, created_at: now }).select('*').single();
    return must(res, 'createArea');
  }
  const result = sqliteDb.prepare(`INSERT INTO areas (name, created_at) VALUES (?, ?)`).run(name, now);
  return { id: Number(result.lastInsertRowid), name, created_at: now };
}

export async function deleteArea(id) {
  if (useSupabase) {
    const res = await supabase.from('areas').delete().eq('id', id);
    if (res.error) throw new Error(res.error.message);
    return;
  }
  sqliteDb.prepare(`DELETE FROM areas WHERE id = ?`).run(id);
}

export async function listInstitutions() {
  if (useSupabase) {
    const res = await supabase
      .from('institutions')
      .select('*')
      .order('kind', { ascending: true })
      .order('name', { ascending: true });
    return must(res, 'listInstitutions') || [];
  }
  return sqliteDb.prepare(`SELECT * FROM institutions ORDER BY kind ASC, name ASC`).all();
}

export async function createInstitution({ kind, name, areaId = null, areaName = '' }) {
  const now = new Date().toISOString();
  if (useSupabase) {
    const res = await supabase
      .from('institutions')
      .insert({ kind, name, area_id: areaId, area_name: areaName, created_at: now })
      .select('*')
      .single();
    return must(res, 'createInstitution');
  }
  const result = sqliteDb
    .prepare(`INSERT INTO institutions (kind, name, area_id, area_name, created_at) VALUES (?, ?, ?, ?, ?)`)
    .run(kind, name, areaId, areaName, now);
  return { id: Number(result.lastInsertRowid), kind, name, area_id: areaId, area_name: areaName, created_at: now };
}

export async function deleteInstitution(id) {
  if (useSupabase) {
    const res = await supabase.from('institutions').delete().eq('id', id);
    if (res.error) throw new Error(res.error.message);
    return;
  }
  sqliteDb.prepare(`DELETE FROM institutions WHERE id = ?`).run(id);
}
