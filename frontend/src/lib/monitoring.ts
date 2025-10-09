// src/lib/monitoring.ts
import { NextApiRequest, NextApiResponse } from 'next';

// In-memory storage untuk metrics (dalam production sebaiknya pakai Redis)
let responseTimeBuffer: number[] = [];
let errorBuffer: { timestamp: Date; error: string; path?: string }[] = [];
let requestCount = 0;

export const updateResponseTime = (time: number) => {
  responseTimeBuffer.push(time);
  if (responseTimeBuffer.length > 100) {
    responseTimeBuffer = responseTimeBuffer.slice(-100);
  }
};

export const logError = (error: string, path?: string) => {
  errorBuffer.push({ 
    timestamp: new Date(), 
    error,
    path 
  });
  // Keep only last hour errors
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  errorBuffer = errorBuffer.filter(e => e.timestamp > oneHourAgo);
};

export const incrementRequestCount = () => {
  requestCount++;
};

export const getMetrics = () => {
  const avgResponseTime = responseTimeBuffer.length > 0 
    ? Math.round(responseTimeBuffer.reduce((a, b) => a + b, 0) / responseTimeBuffer.length)
    : 0;
    
  const recentErrors = errorBuffer.filter(e => 
    e.timestamp > new Date(Date.now() - 60 * 60 * 1000)
  );

  return {
    avgResponseTime,
    errorCount: recentErrors.length,
    requestCount,
    responseTimeBuffer: [...responseTimeBuffer],
    recentErrors: recentErrors.map(e => ({
      timestamp: e.timestamp,
      error: e.error,
      path: e.path
    }))
  };
};

// Middleware untuk tracking performance
export const withPerformanceTracking = (
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void | NextApiResponse>
) => {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const startTime = Date.now();
    
    try {
      incrementRequestCount();
      const result = await handler(req, res);
      
      const responseTime = Date.now() - startTime;
      updateResponseTime(responseTime);
      
      return result;
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateResponseTime(responseTime);
      
      logError(
        error instanceof Error ? error.message : String(error), 
        req.url
      );
      
      throw error;
    }
  };
};