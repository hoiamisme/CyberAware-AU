// lib/security.ts - Security configuration and utilities
export const SECURITY_CONFIG = {
  // Obfuscated paths untuk endpoints penting
  SECURE_PATHS: {
    ADMIN: '/x9k2m8q7',           // Admin dashboard
    LOGIN: '/auth/s3cur3',        // Login endpoint  
    REGISTER: '/auth/r3g1st3r',   // Register endpoint
    API_BASE: '/api/v2/sec',      // API base path
    COURSES: '/l3arn1ng',         // Courses path
    EBOOKS: '/d1g1t4l-l1br4ry',  // E-books path
    PROFILE: '/us3r-pr0f1l3',     // User profile
    MY_COURSES: '/my-l3arn1ng'    // My courses
  },
  
  // Security headers
  HEADERS: {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff', 
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'",
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Powered-By': 'TNI-AU-Secure-v2.1'
  },

  // Rate limiting
  RATE_LIMIT: {
    LOGIN_ATTEMPTS: 3,
    API_REQUESTS_PER_MINUTE: 60,
    DOWNLOAD_REQUESTS_PER_HOUR: 10
  },

  // Session configuration
  SESSION: {
    SECRET_KEY: process.env.SESSION_SECRET || 'tni-au-cyber-defense-2025-ultra-secure',
    COOKIE_NAME: '__tni_au_sess',
    MAX_AGE: 24 * 60 * 60 * 1000 // 24 hours
  }
}

// URL generator untuk path yang aman
export const generateSecurePath = (type: keyof typeof SECURITY_CONFIG.SECURE_PATHS): string => {
  return SECURITY_CONFIG.SECURE_PATHS[type]
}

// Security middleware untuk Next.js
export const applySecurityHeaders = (headers: any) => {
  Object.entries(SECURITY_CONFIG.HEADERS).forEach(([key, value]) => {
    headers[key] = value
  })
  return headers
}

// Generate random session token
export const generateSecureToken = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < 64; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// Validate secure access
export const validateSecureAccess = (userAgent: string, ip: string): boolean => {
  // Basic bot detection
  const botPatterns = [
    /bot/i, /crawler/i, /spider/i, /scraper/i, 
    /curl/i, /wget/i, /python/i, /java/i
  ]
  
  const isSuspiciousUA = botPatterns.some(pattern => pattern.test(userAgent))
  
  // Whitelist TNI networks (example IPs)
  const allowedNetworks = [
    '192.168.', '10.0.', '172.16.', 
    '127.0.0.1', 'localhost'
  ]
  
  const isAllowedNetwork = allowedNetworks.some(network => ip.startsWith(network))
  
  return !isSuspiciousUA && isAllowedNetwork
}
