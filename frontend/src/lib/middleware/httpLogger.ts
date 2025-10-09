// src/lib/middleware/httpLogger.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { loggers } from '../logger';

interface ExtendedApiRequest extends NextApiRequest {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
  startTime?: number;
}

export function withHttpLogger(handler: (req: ExtendedApiRequest, res: NextApiResponse) => Promise<void>) {
  return async (req: ExtendedApiRequest, res: NextApiResponse) => {
    const startTime = Date.now();
    req.startTime = startTime;
    
    const { method, url } = req;
    const userId = req.user?.userId;
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'Unknown';
    
    // Log incoming request
    loggers.api.request(method || 'UNKNOWN', url || '/', userId, ip);
    
    // Simple response logging function
    const logResponse = (statusCode: number) => {
      const duration = Date.now() - startTime;
      loggers.api.response(method || 'UNKNOWN', url || '/', statusCode, duration);
    };
    
    try {
      await handler(req, res);
      
      // Log response if not already logged
      if (!req.startTime) {
        logResponse(res.statusCode);
      }
    } catch (error) {
      loggers.api.error(method || 'UNKNOWN', url || '/', error, userId);
      
      // If response hasn't been sent yet, send error response
      if (!res.headersSent) {
        logResponse(500);
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  };
}

// Helper function for manual logging in API handlers
export function logApiResponse(req: ExtendedApiRequest, res: NextApiResponse, statusCode: number) {
  if (req.startTime) {
    const duration = Date.now() - req.startTime;
    const { method, url } = req;
    loggers.api.response(method || 'UNKNOWN', url || '/', statusCode, duration);
    req.startTime = undefined; // Mark as logged
  }
}

export default withHttpLogger;