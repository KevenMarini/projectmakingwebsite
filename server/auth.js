import crypto from 'node:crypto';
import * as store from './store.js';

const COOKIE_NAME = 'pj_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// Ephemeral fallback secret for local dev only — always set SESSION_SECRET in production
const fallbackSecret = crypto.randomBytes(32).toString('hex');

function getSessionSecret() {
  return process.env.SESSION_SECRET?.trim() || fallbackSecret;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(input, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  const actual = crypto.scryptSync(String(input), salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

/**
 * Ensures at least one Main Admin exists on startup.
 */
export async function seedMainAdminIfNeeded() {
  const count = await store.countMainAdmins();
  if (count > 0) {
    return { seeded: false, usingDefaultPassword: !process.env.ADMIN_PASSWORD?.trim() };
  }

  const username = (process.env.ADMIN_USERNAME?.trim() || 'pj_master').toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim() || 'ProjectJr#Admin2026!';
  const displayName = process.env.ADMIN_DISPLAY_NAME?.trim() || 'Main Admin';

  await store.createAdmin({
    username,
    displayName,
    passwordHash: hashPassword(password),
    role: 'main',
    createdBy: 'system',
  });

  return {
    seeded: true,
    username,
    password,
    usingDefaultPassword: !process.env.ADMIN_PASSWORD?.trim(),
  };
}

export function signSession(admin) {
  const payload = Buffer.from(
    JSON.stringify({
      uid: admin.id,
      sub: admin.username,
      name: admin.display_name,
      role: admin.role,
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export async function verifySession(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    const row = await store.findAdminById(parsed.uid);
    if (!row || !row.is_active) return null;
    return {
      uid: row.id,
      sub: row.username,
      name: row.display_name,
      role: row.role,
    };
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

/**
 * Accepts EITHER Authorization: Bearer <token> OR HttpOnly cookie.
 * Bearer tokens work reliably across cross-domain Vercel <-> Render deployments
 * even when Chrome, Brave, or Safari block third-party cookies!
 */
export async function getSessionFromReq(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) {
      const session = await verifySession(bearerToken);
      if (session) return session;
    }
  }
  const cookies = parseCookies(req.headers.cookie);
  return verifySession(cookies[COOKIE_NAME]);
}

export function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    `SameSite=${isProd ? 'None' : 'Lax'}`,
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isProd) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `${COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    `SameSite=${isProd ? 'None' : 'Lax'}`,
    'Max-Age=0',
  ];
  if (isProd) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export async function requireAdmin(req, res, next) {
  try {
    const session = await getSessionFromReq(req);
    if (!session) return res.status(401).json({ error: 'Authentication required.' });
    req.admin = session;
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function requireMainAdmin(req, res, next) {
  try {
    const session = await getSessionFromReq(req);
    if (!session) return res.status(401).json({ error: 'Authentication required.' });
    if (session.role !== 'main') {
      return res.status(403).json({ error: 'Main Admin permission required for this action.' });
    }
    req.admin = session;
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function requireMainOrManager(req, res, next) {
  try {
    const session = await getSessionFromReq(req);
    if (!session) return res.status(401).json({ error: 'Authentication required.' });
    if (session.role !== 'main' && session.role !== 'manager') {
      return res.status(403).json({ error: 'Main Admin or Manager Admin permission required.' });
    }
    req.admin = session;
    return next();
  } catch (err) {
    return next(err);
  }
}
