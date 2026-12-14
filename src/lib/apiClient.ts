/**
 * Portable API Client
 * Supports same-origin calls (Vercel, Netlify, cPanel Node.js, Docker, AI Studio)
 * AND remote backend routing via VITE_API_BASE_URL (for static cPanel / WordPress deployments).
 */
const RAW_BASE = (import.meta.env?.VITE_API_BASE_URL as string | undefined) || "";
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  return fetch(apiUrl(input), init);
}
