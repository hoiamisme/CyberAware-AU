// src/lib/api.ts
const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

export async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('cyber_token') : null;
  const headers: Record<string,string> = { 'Content-Type': 'application/json', ...(opts.headers as any || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  // Use Next.js API routes instead of external backend
  const url = path.startsWith('/api') ? path : `/api${path}`;
  
  const res = await fetch(url, { ...opts, headers });
  const text = await res.text();
  try { 
    return JSON.parse(text || '{}'); 
  } catch { 
    return text; 
  }
}

export function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (!token) localStorage.removeItem('cyber_token'); 
  else localStorage.setItem('cyber_token', token);
}

export function getToken(){ 
  if (typeof window === 'undefined') return null; 
  return localStorage.getItem('cyber_token'); 
}

export function removeToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('cyber_token');
}
