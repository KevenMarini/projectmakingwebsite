/**
 * Single API URL helper.
 * - Local dev & single-server hosting: leaves base empty (uses relative `/api/...` + Vite proxy).
 * - Split hosting (e.g. Vercel frontend + Render/Railway backend): set `VITE_API_URL=https://your-api.onrender.com`.
 */
const rawBase = (import.meta.env.VITE_API_URL as string | undefined) || '';
export const API_BASE = rawBase.trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}
