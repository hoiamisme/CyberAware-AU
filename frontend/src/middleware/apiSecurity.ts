// src/middleware/apiSecurity.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { createSecurityMiddleware } from '../lib/httpSecurity';
import { loggers } from '../lib/logger';
import { metricsHelpers } from '../lib/metrics';

const securityMiddleware = createSecurityMiddleware();

type ApiHandler = (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void;

// Higher-order function to wrap API handlers with security
export const withSecurity = (handler: ApiHandler): ApiHandler => {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const startTime = Date.now();
    const ip = getClientIP(req);
    const method = req.method || 'UNKNOWN';
    const url = req.url || 'unknown';

    try {
      // Apply security middleware
      await new Promise<void>((resolve, reject) => {
        securityMiddleware.apiSecurity(req, res, () => {
          resolve();
        });
      });

      // Log the request
      loggers.api.request(method, url, undefined, ip);

      // Execute the original handler
      await handler(req, res);

      // Track successful request
      const duration = (Date.now() - startTime) / 1000;
      metricsHelpers.trackHttpRequest(method, url, res.statusCode || 200, duration);

    } catch (error: any) {
      const duration = (Date.now() - startTime) / 1000;
      
      // Log the error
      loggers.api.error(method, url, error);
      
      // Track failed request
      metricsHelpers.trackHttpRequest(method, url, 500, duration);
      metricsHelpers.trackError('api_error', 'medium');
      
      // Send error response if not already sent
      if (!res.headersSent) {
        if (error.message?.includes('CORS')) {
          res.status(403).json({ message: 'Cross-origin request blocked' });
        } else if (error.message?.includes('security')) {
          res.status(429).json({ message: 'Request blocked for security reasons' });
        } else {
          res.status(500).json({ message: 'Internal server error' });
        }
      }
    }
  };
};

// Rate limiting store (in-memory for simplicity, use Redis for production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiting middleware
export const withRateLimit = (
  maxRequests: number = 100, 
  windowMs: number = 15 * 60 * 1000 // 15 minutes
) => {
  return (handler: ApiHandler): ApiHandler => {
    return async (req: NextApiRequest, res: NextApiResponse) => {
      const ip = getClientIP(req);
      const now = Date.now();
      const key = `rate_limit:${ip}`;
      
      // Get current rate limit data
      const current = rateLimitStore.get(key);
      
      // Reset if window has expired
      if (!current || now > current.resetTime) {
        rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
        return handler(req, res);
      }
      
      // Check if limit exceeded
      if (current.count >= maxRequests) {
        loggers.security.suspicious_activity(0, `Rate limit exceeded`, ip);
        metricsHelpers.trackSecurityEvent('rate_limit_exceeded', 'warning');
        
        res.status(429).json({
          message: 'Too many requests from this IP, please try again later.',
          retryAfter: Math.ceil((current.resetTime - now) / 1000)
        });
        return;
      }
      
      // Increment counter
      current.count++;
      rateLimitStore.set(key, current);
      
      return handler(req, res);
    };
  };
};

// Admin-only middleware
export const withAdminOnly = (handler: ApiHandler): ApiHandler => {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const ip = getClientIP(req);
    
    // Check if IP is from localhost (admin development)
    const isLocalAdmin = ['127.0.0.1', '::1'].includes(ip) || ip.includes('localhost');
    
    // In production, you might want to check for specific admin IPs or tokens
    if (!isLocalAdmin && process.env.NODE_ENV === 'production') {
      loggers.security.access_denied(0, req.url || 'unknown', ip);
      metricsHelpers.trackSecurityEvent('admin_access_denied', 'critical');
      
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    return handler(req, res);
  };
};

// Combine multiple middlewares
export const withMiddleware = (...middlewares: Array<(handler: ApiHandler) => ApiHandler>) => {
  return (handler: ApiHandler): ApiHandler => {
    return middlewares.reduce((acc, middleware) => middleware(acc), handler);
  };
};

// Helper function to get client IP
function getClientIP(req: NextApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = forwarded 
    ? (Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0])
    : req.socket.remoteAddress || 'unknown';
  return ip;
}

// Clean up rate limit store periodically (every hour)
setInterval(() => {
  const now = Date.now();
  rateLimitStore.forEach((data, key) => {
    if (now > data.resetTime) {
      rateLimitStore.delete(key);
    }
  });
}, 60 * 60 * 1000); // 1 hour