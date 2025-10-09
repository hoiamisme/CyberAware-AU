// src/lib/api.ts
import { getValidToken, setToken as setTokenUtil, clearAllTokens } from '../utils/tokenUtils';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

async function refreshToken(): Promise<string | null> {
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }
  
  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const currentToken = getValidToken();
      if (!currentToken) {
        console.log('No token to refresh');
        return null;
      }
      
      const response = await fetch('/api/auth/refresh-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        }
      });
      
      if (!response.ok) {
        console.error('Token refresh failed:', response.status);
        return null;
      }
      
      const data = await response.json();
      if (data.token) {
        setTokenUtil(data.token);
        console.log('Token refreshed successfully');
        return data.token;
      }
      
      return null;
    } catch (error) {
      console.error('Token refresh error:', error);
      return null;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();
  
  return refreshPromise;
}

export async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = getValidToken();
  const headers: Record<string,string> = { 
    'Content-Type': 'application/json', 
    ...(opts.headers as any || {}) 
  };
  
  // Only add Authorization header if token is valid
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Use Next.js API routes instead of external backend
  const url = path.startsWith('/api') ? path : `/api${path}`;
  
  try {
    const res = await fetch(url, { ...opts, headers });
    
    // Check if token expired
    if (res.status === 401) {
      const errorData = await res.text();
      let parsedError;
      try {
        parsedError = JSON.parse(errorData);
      } catch {
        parsedError = { error: 'UNKNOWN' };
      }
      
      // If token expired, try to refresh
      if (parsedError.error === 'TOKEN_EXPIRED' && token) {
        console.log('Token expired, attempting refresh...');
        const newToken = await refreshToken();
        
        if (newToken) {
          // Retry the original request with new token
          headers['Authorization'] = `Bearer ${newToken}`;
          const retryRes = await fetch(url, { ...opts, headers });
          const retryText = await retryRes.text();
          try {
            return JSON.parse(retryText || '{}');
          } catch {
            return retryText;
          }
        } else {
          // Refresh failed, clear tokens and redirect to login
          clearAllTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return { error: 'TOKEN_REFRESH_FAILED', message: 'Sesi telah berakhir. Silakan login kembali.' };
        }
      }
    }
    
    // Parse response
    const text = await res.text();
    let data;
    try { 
      data = JSON.parse(text || '{}'); 
    } catch { 
      data = text; 
    }
    
    // If response is not OK and it's JSON, return it (contains error info)
    // If response is not OK and it's not JSON, throw error
    if (!res.ok) {
      console.warn(`API request failed: ${res.status} ${res.statusText}`, data);
      // Return the error response (don't throw) so caller can handle it
      return data;
    }
    
    return data;
  } catch (error) {
    console.error('API fetch error:', error);
    throw error;
  }
}

export function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (!token) {
    clearAllTokens();
  } else {
    localStorage.setItem('cyber_token', token);
  }
}

export function getToken(){ 
  if (typeof window === 'undefined') return null; 
  return getValidToken();
}

export function removeToken() {
  if (typeof window === 'undefined') return;
  clearAllTokens();
}

// Helper function for making authenticated API calls with auto-refresh
export async function apiRequest(url: string, options: RequestInit = {}): Promise<any> {
  try {
    const response = await apiFetch(url, options);
    
    if (response.error === 'TOKEN_REFRESH_FAILED') {
      throw new Error(response.message || 'Token refresh failed');
    }
    
    return response;
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}
