// src/lib/auth.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { extractTokenFromRequest, validateServerTokenDetailed, TokenPayload } from '../utils/tokenUtils';

export interface AuthenticatedRequest extends NextApiRequest {
  user?: TokenPayload;
  getUserId?: () => number | null;
  isAdmin?: () => boolean;
}

/**
 * Middleware to authenticate API requests
 */
export function withAuth(handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void>) {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    try {
      const token = extractTokenFromRequest(req);
      
      if (!token) {
        return res.status(401).json({ 
          error: 'TOKEN_MISSING',
          message: 'Token tidak ditemukan. Authorization header atau token di body diperlukan.',
          code: 'AUTH_001'
        });
      }
      
      const result = validateServerTokenDetailed(token);
      
      if (!result.success) {
        // Handle specific token errors
        const statusCode = result.error === 'TOKEN_EXPIRED' ? 401 : 401;
        
        return res.status(statusCode).json({ 
          error: result.error,
          message: result.message,
          code: result.error === 'TOKEN_EXPIRED' ? 'AUTH_002' : 'AUTH_003',
          expiredAt: result.expiredAt
        });
      }
      
      // Attach user info to request
      req.user = result.payload!;
      
      // Add helper methods
      req.getUserId = () => req.user?.userId || null;
      req.isAdmin = () => req.user?.role === 'admin';
      
      // Continue to the actual handler
      return handler(req, res);
      
    } catch (error) {
      console.error('Auth middleware error:', error);
      return res.status(500).json({ 
        error: 'INTERNAL_ERROR',
        message: 'Terjadi kesalahan saat memverifikasi token',
        code: 'AUTH_500'
      });
    }
  };
}

/**
 * Middleware to check if user has admin role
 */
export function withAdminAuth(handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void>) {
  return withAuth(async (req: AuthenticatedRequest, res: NextApiResponse) => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Akses ditolak',
        message: 'Hanya admin yang dapat mengakses endpoint ini' 
      });
    }
    
    return handler(req, res);
  });
}

/**
 * Extract user ID from authenticated request
 */
export function getUserId(req: AuthenticatedRequest): number | null {
  return req.user?.userId || null;
}

/**
 * Check if user is admin
 */
export function isAdmin(req: AuthenticatedRequest): boolean {
  return req.user?.role === 'admin';
}
