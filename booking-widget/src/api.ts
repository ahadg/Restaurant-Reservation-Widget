const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
let token = localStorage.getItem('booking_token') || '';
export const auth = { get: () => token, set: (value: string) => { token = value; localStorage.setItem('booking_token', value); }, clear: () => { token = ''; localStorage.removeItem('booking_token'); } };
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  if (!response.ok) { const body = await response.json().catch(() => ({})); const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message; if (response.status === 401) auth.clear(); throw new Error(msg || `Request failed (${response.status})`); }
  return response.json();
}
export const requestId = () => crypto.randomUUID();
