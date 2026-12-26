import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'nexlab.db');
const db = new DatabaseSync(dbPath);

db.exec(`PRAGMA journal_mode = WAL;`);
db.exec(`PRAGMA foreign_keys = ON;`);

db.exec(`
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference_id TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    project_title TEXT NOT NULL,
    description TEXT NOT NULL,
    expected_outcome TEXT NOT NULL,
    has_existing_assets TEXT NOT NULL DEFAULT 'no',
    project_type TEXT NOT NULL,
    scope_type TEXT NOT NULL,
    components_needed TEXT NOT NULL,
    physical_delivery TEXT NOT NULL,
    preferred_tech TEXT DEFAULT '',
    budget_range TEXT NOT NULL,
    timeline TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    organization TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'submitted',
    progress_percent INTEGER NOT NULL DEFAULT 5,
    estimated_delivery TEXT DEFAULT '',
    public_summary TEXT DEFAULT '',
    admin_notes TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_enquiries_ref ON enquiries(reference_id);
  CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
  CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created_at DESC);

  CREATE TABLE IF NOT EXISTS attachments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enquiry_id INTEGER NOT NULL,
    original_name TEXT NOT NULL,
    stored_name TEXT UNIQUE NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS email_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enquiry_id INTEGER,
    recipient TEXT NOT NULL,
    email_type TEXT NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL,
    error_message TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE SET NULL
  );

  -- Role-Based Admins ('main' can create/manage/delete other admins; 'admin' manages projects & bills only)
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('main', 'manager', 'admin')),
    is_active INTEGER NOT NULL DEFAULT 1,
    created_by TEXT DEFAULT 'system',
    created_at TEXT NOT NULL,
    last_login_at TEXT DEFAULT ''
  );

  -- Public progress updates posted by admins (visible on /project-status)
  CREATE TABLE IF NOT EXISTS project_updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enquiry_id INTEGER NOT NULL,
    stage TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    author_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_updates_enquiry ON project_updates(enquiry_id, created_at DESC);

  -- Bills / Invoices per project (visible on /project-status)
  CREATE TABLE IF NOT EXISTS project_bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enquiry_id INTEGER UNIQUE NOT NULL,
    invoice_number TEXT UNIQUE NOT NULL,
    items_json TEXT NOT NULL DEFAULT '[]',
    discount_amount REAL NOT NULL DEFAULT 0,
    total_amount REAL NOT NULL DEFAULT 0,
    amount_paid REAL NOT NULL DEFAULT 0,
    payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partial', 'paid')),
    payment_note TEXT DEFAULT '',
    due_date TEXT DEFAULT '',
    updated_by TEXT DEFAULT '',
    updated_at TEXT NOT NULL,
    FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE CASCADE
  );

  -- Internal audit log of admin actions
  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_username TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT DEFAULT '',
    details TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at DESC);

  CREATE TABLE IF NOT EXISTS areas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS institutions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL CHECK (kind IN ('school', 'college')),
    name TEXT NOT NULL,
    area_id INTEGER,
    area_name TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    UNIQUE(kind, name),
    FOREIGN KEY (area_id) REFERENCES areas(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS contact_numbers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL,
    phone TEXT NOT NULL,
    note TEXT DEFAULT '',
    whatsapp_enabled INTEGER NOT NULL DEFAULT 1,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
`);

// Safe forward migrations for existing databases created in earlier commits
function ensureColumn(table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

ensureColumn('enquiries', 'progress_percent', 'INTEGER NOT NULL DEFAULT 5');
ensureColumn('enquiries', 'estimated_delivery', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'public_summary', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'pool_status', "TEXT NOT NULL DEFAULT 'available'");
ensureColumn('enquiries', 'assigned_admin_id', 'INTEGER');
ensureColumn('enquiries', 'assigned_admin_username', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'assigned_admin_name', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'assigned_at', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'dropped_by_username', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'dropped_reason', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'transfer_to_admin_id', 'INTEGER');
ensureColumn('enquiries', 'transfer_to_username', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'transfer_to_name', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'transfer_note', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'institution_kind', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'institution_id', 'INTEGER');
ensureColumn('enquiries', 'area_id', 'INTEGER');
ensureColumn('enquiries', 'area_name', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'passed_on', 'INTEGER NOT NULL DEFAULT 0');
ensureColumn('enquiries', 'passed_on_by', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'assigned_manager_id', 'INTEGER');
ensureColumn('enquiries', 'assigned_manager_username', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'assigned_manager_name', "TEXT DEFAULT ''");
ensureColumn('enquiries', 'drive_link', "TEXT DEFAULT ''");

ensureColumn('admins', 'institution_kind', "TEXT DEFAULT ''");
ensureColumn('admins', 'institution_id', 'INTEGER');
ensureColumn('admins', 'institution_name', "TEXT DEFAULT ''");
ensureColumn('admins', 'area_id', 'INTEGER');
ensureColumn('admins', 'area_name', "TEXT DEFAULT ''");
ensureColumn('admins', 'institutions_json', "TEXT DEFAULT '[]'");
ensureColumn('admins', 'areas_json', "TEXT DEFAULT '[]'");

// Migrate legacy SQLite admins CHECK constraint to allow 'manager' role safely
const adminsMeta = db.prepare(`SELECT sql FROM sqlite_master WHERE type='table' AND name='admins'`).get();
if (adminsMeta?.sql && !adminsMeta.sql.includes("'manager'")) {
  db.exec(`PRAGMA foreign_keys = OFF;`);
  db.exec(`
    CREATE TABLE admins_v4 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('main', 'manager', 'admin')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT DEFAULT 'system',
      created_at TEXT NOT NULL,
      last_login_at TEXT DEFAULT '',
      institution_kind TEXT DEFAULT '',
      institution_id INTEGER,
      institution_name TEXT DEFAULT '',
      area_id INTEGER,
      area_name TEXT DEFAULT '',
      institutions_json TEXT DEFAULT '[]',
      areas_json TEXT DEFAULT '[]'
    );
    INSERT INTO admins_v4 (
      id, username, display_name, password_hash, role, is_active, created_by, created_at, last_login_at,
      institution_kind, institution_id, institution_name, area_id, area_name, institutions_json, areas_json
    )
    SELECT
      id, username, display_name, password_hash, role, is_active, created_by, created_at, last_login_at,
      institution_kind, institution_id, institution_name, area_id, area_name, institutions_json, areas_json
    FROM admins;
    DROP TABLE admins;
    ALTER TABLE admins_v4 RENAME TO admins;
  `);
  db.exec(`PRAGMA foreign_keys = ON;`);
}

ensureColumn('admins', 'phone', "TEXT DEFAULT ''");
ensureColumn('admins', 'email', "TEXT DEFAULT ''");
ensureColumn('admins', 'free_hours', "TEXT DEFAULT ''");

// Map legacy 'new' status to 'submitted' smoothly for existing rows
db.prepare(`UPDATE enquiries SET status = 'submitted' WHERE status = 'new'`).run();

export function logActivity({ actorUsername, actorRole, action, target = '', details = '' }) {
  db.prepare(`
    INSERT INTO activity_logs (actor_username, actor_role, action, target, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(actorUsername, actorRole, action, target, details, new Date().toISOString());
}

export default db;
