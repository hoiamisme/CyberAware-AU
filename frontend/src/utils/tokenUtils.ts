// src/utils/tokenUtils.ts
import jwt from 'jsonwebtoken';

export interface TokenPayload {
  userId: number;
  email: string;
  role: string;
  sessionId?: string;
  device?: string;
  loginTime?: string;
  iat?: number;
  exp?: number;
}

export const clearAllTokens = () => {
  // Clear all possible token storage locations
  localStorage.removeItem('cyber_token')
  localStorage.removeItem('token')
  localStorage.removeItem('jwt_token')
  localStorage.removeItem('authToken')
  localStorage.removeItem('user')
  
  // Clear sessionStorage too
  sessionStorage.removeItem('cyber_token')
  sessionStorage.removeItem('token')
  sessionStorage.removeItem('jwt_token')
  sessionStorage.removeItem('authToken')
  sessionStorage.removeItem('user')
  
  console.log('All tokens and user data cleared')
}

export const getValidToken = (): string | null => {
  const possibleKeys = ['cyber_token', 'token', 'jwt_token', 'authToken']
  
  for (const key of possibleKeys) {
    const token = localStorage.getItem(key)
    if (token && isValidTokenFormat(token)) {
      return token
    }
  }
  
  return null
}

export const setToken = (token: string): void => {
  localStorage.setItem('cyber_token', token)
}

export const getToken = (): string | null => {
  return localStorage.getItem('cyber_token')
}

export const isValidTokenFormat = (token: string | null): boolean => {
  if (!token || typeof token !== 'string') return false
  
  // Allow demo tokens
  const isDemoToken = token === 'demo-admin-token-12345' || 
                      token === 'demo-user-token-12345' ||
                      token === 'demo-pimpinan-token-12345'
  if (isDemoToken) return true
  
  // Regular JWT should have 3 parts
  const parts = token.split('.')
  return parts.length === 3
}

export interface TokenValidationResult {
  success: boolean;
  payload?: TokenPayload;
  error?: string;
  message?: string;
  expiredAt?: Date;
}

/**
 * Validate and decode JWT token on server-side with detailed error info
 */
export const validateServerTokenDetailed = (token: string): TokenValidationResult => {
  if (!token || !isValidTokenFormat(token)) {
    return {
      success: false,
      error: 'INVALID_FORMAT',
      message: 'Token format tidak valid'
    };
  }
  
  // Handle demo tokens
  if (token === 'demo-admin-token-12345') {
    return {
      success: true,
      payload: {
        userId: 1,
        email: 'admin@tni.au.mil.id',
        role: 'admin',
        sessionId: 'demo-admin-session'
      }
    };
  }
  
  if (token === 'demo-user-token-12345') {
    return {
      success: true,
      payload: {
        userId: 2,
        email: 'demo@tni.au.mil.id',
        role: 'user',
        sessionId: 'demo-user-session'
      }
    };
  }

  if (token === 'demo-pimpinan-token-12345') {
    return {
      success: true,
      payload: {
        userId: 11,
        email: 'pimpinan@tni.au.mil.id',
        role: 'pimpinan',
        sessionId: 'demo-pimpinan-session'
      }
    };
  }
  
  // Verify real JWT (only if running server-side)
  if (typeof window === 'undefined') {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as TokenPayload;
      return {
        success: true,
        payload: decoded
      };
    } catch (jwtError: any) {
      // Handle specific JWT errors gracefully without logging as errors
      if (jwtError.name === 'TokenExpiredError') {
        console.log('Token expired, will attempt refresh:', jwtError.expiredAt);
        return {
          success: false,
          error: 'TOKEN_EXPIRED',
          message: 'Token telah kedaluwarsa. Silakan login kembali.',
          expiredAt: jwtError.expiredAt
        };
      } else if (jwtError.name === 'JsonWebTokenError') {
        console.log('Invalid token format:', jwtError.message);
        return {
          success: false,
          error: 'INVALID_TOKEN',
          message: 'Token tidak valid atau rusak.'
        };
      } else if (jwtError.name === 'NotBeforeError') {
        console.log('Token not yet active:', jwtError.message);
        return {
          success: false,
          error: 'TOKEN_NOT_ACTIVE',
          message: 'Token belum dapat digunakan.'
        };
      }
      
      console.warn('JWT verification failed with unknown error:', jwtError.name, jwtError.message);
      return {
        success: false,
        error: 'JWT_ERROR',
        message: 'Token verification failed.'
      };
    }
  }
  
  return {
    success: false,
    error: 'SERVER_ONLY',
    message: 'Token validation hanya dapat dilakukan di server'
  };
}

/**
 * Validate and decode JWT token on server-side (legacy function for backward compatibility)
 */
export const validateServerToken = (token: string): TokenPayload | null => {
  const result = validateServerTokenDetailed(token);
  return result.success ? result.payload! : null;
}

/**
 * Extract token from request headers or body
 */
export const extractTokenFromRequest = (req: any): string | null => {
  // Try Authorization header first
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.replace('Bearer ', '');
  }
  
  // Try request body as fallback
  if (req.body && req.body.token) {
    return req.body.token;
  }
  
  return null;
}

/**
 * Clean up invalid tokens from localStorage
 */
export const cleanupInvalidTokens = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  let cleaned = false;
  
  const tokens = ['cyber_token', 'token', 'jwt_token', 'authToken'];
  tokens.forEach(key => {
    const token = localStorage.getItem(key);
    if (token && !isValidTokenFormat(token)) {
      localStorage.removeItem(key);
      cleaned = true;
      console.log(`Removed invalid token from ${key}`);
    }
  });
  
  return cleaned;
}

/**
 * Check if current token is valid (client-side)
 */
export const isTokenValid = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const token = getValidToken();
  if (!token) return false;
  
  // Demo tokens are always valid
  if (token === 'demo-admin-token-12345' || 
      token === 'demo-user-token-12345' ||
      token === 'demo-pimpinan-token-12345') {
    return true;
  }
  
  // For real JWTs, check if format is valid and not expired (simple client-side check)
  if (!isValidTokenFormat(token)) return false;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const now = Math.floor(Date.now() / 1000);
    return payload.exp > now;
  } catch {
    return false;
  }
}
