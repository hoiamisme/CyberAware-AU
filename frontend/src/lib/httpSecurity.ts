// src/lib/security.ts
import helmet from 'helmet';
import cors from 'cors';
import type { NextApiRequest, NextApiResponse } from 'next';
import { loggers } from './logger';
import { metricsHelpers } from './metrics';

// Security configuration
const securityConfig = {
  // Helmet configuration for security headers
  helmet: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: [
          "'self'", 
          "'unsafe-inline'", 
          "https://fonts.googleapis.com",
          "https://cdn.jsdelivr.net"
        ],
        fontSrc: [
          "'self'", 
          "https://fonts.gstatic.com",
          "https://cdn.jsdelivr.net"
        ],
        scriptSrc: [
          "'self'", 
          "'unsafe-eval'", // Next.js requires this for development
          "'unsafe-inline'", // For inline scripts (minimize in production)
          "https://cdn.jsdelivr.net"
        ],
        imgSrc: [
          "'self'", 
          "data:", 
          "https://images.unsplash.com",
          "blob:"
        ],
        connectSrc: [
          "'self'",
          "https://api.cyberaware.tni-au.mil.id", // Your API domain
          process.env.NODE_ENV === 'development' ? "http://localhost:3000" : ""
        ].filter(Boolean),
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false, // Disable for Next.js compatibility
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    },
    noSniff: true,
    frameguard: { action: 'deny' },
    xssFilter: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
  },

  // CORS configuration
  cors: {
    origin: function (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      
      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:3001', // Next.js app
        'http://localhost:3002', // Grafana
        'https://cyberaware.tni-au.mil.id',
        'https://api.cyberaware.tni-au.mil.id',
      ];

      // In development, allow localhost with any port
      if (process.env.NODE_ENV === 'development' && origin.includes('localhost')) {
        return callback(null, true);
      }

      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        // Log suspicious origin attempts
        loggers.security.suspicious_activity(0, `Blocked CORS request from origin: ${origin}`, 'unknown');
        metricsHelpers.trackSecurityEvent('cors_violation', 'warning');
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Origin',
      'X-Requested-With',
      'Content-Type',
      'Accept',
      'Authorization',
      'Cache-Control',
      'Pragma'
    ],
    credentials: true,
    optionsSuccessStatus: 200, // Some legacy browsers choke on 204
    maxAge: 86400 // 24 hours
  }
};

// Security middleware factory
export const createSecurityMiddleware = () => {
  const corsMiddleware = cors(securityConfig.cors);

  return {
    cors: corsMiddleware,
    
    // Combined security middleware for API routes
    apiSecurity: async (req: NextApiRequest, res: NextApiResponse, next: () => void) => {
      // Apply CORS
      await new Promise<void>((resolve, reject) => {
        corsMiddleware(req as any, res as any, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      // Apply security headers
      applySecurityHeaders(res);

      // IP-based security checks
      const clientIP = getClientIP(req);
      
      // Check for suspicious patterns
      if (isSuspiciousRequest(req)) {
        loggers.security.suspicious_activity(0, `Suspicious request pattern detected`, clientIP);
        metricsHelpers.trackSecurityEvent('suspicious_pattern', 'warning');
        return res.status(429).json({ message: 'Request blocked for security reasons' });
      }

      next();
    }
  };
};

// Apply security headers manually
const applySecurityHeaders = (res: NextApiResponse) => {
  // X-Content-Type-Options
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // X-Frame-Options
  res.setHeader('X-Frame-Options', 'DENY');
  
  // X-XSS-Protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Referrer-Policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Strict-Transport-Security (HSTS) - only in production with HTTPS
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  
  // Remove X-Powered-By header
  res.removeHeader('X-Powered-By');
};

// Helper functions
const getClientIP = (req: NextApiRequest): string => {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = forwarded 
    ? (Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0])
    : req.socket.remoteAddress || 'unknown';
  return ip;
};

const isSuspiciousRequest = (req: NextApiRequest): boolean => {
  const userAgent = req.headers['user-agent'] || '';
  const url = req.url || '';
  
  // Check for common attack patterns
  const suspiciousPatterns = [
    /\.(php|asp|jsp)$/i,
    /wp-admin|wp-login/i,
    /<script/i,
    /javascript:/i,
    /eval\(/i,
    /union.*select/i,
    /\/etc\/passwd/i,
    /\.\.\/\.\.\//,
  ];
  
  return suspiciousPatterns.some(pattern => pattern.test(url)) ||
         suspiciousPatterns.some(pattern => pattern.test(userAgent));
};

export default securityConfig;