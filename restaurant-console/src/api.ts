const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
let token = localStorage.getItem('operator_token') || '';
export const session = { loggedIn: () => !!token, set: (value: string) => { token = value; localStorage.setItem('operator_token', value); }, clear: () => { token = ''; localStorage.removeItem('operator_token'); } };
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> { const response = await fetch(`${BASE}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } }); if (!response.ok) { const err = await response.json().catch(() => ({})); throw new Error(err.message || `Request failed (${response.status})`); } return response.json(); }
export const post = <T,>(path: string, data: unknown) => api<T>(path, { method: 'POST', headers: { 'Idempotency-Key': crypto.randomUUID() }, body: JSON.stringify(data) });
