// src/lib/logger.ts
import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';

// Define log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each log level
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

// Add colors to winston
winston.addColors(logColors);

// Custom format for console output
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf((info) => {
    if (info.stack) {
      return `${info.timestamp} ${info.level}: ${info.message}\n${info.stack}`;
    }
    return `${info.timestamp} ${info.level}: ${info.message}`;
  })
);

// Custom format for file output
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');

// Configure transports
const transports: winston.transport[] = [
  // Console transport for development
  new winston.transports.Console({
    level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'development' ? 'debug' : 'info'),
    format: consoleFormat,
  }),
];

// Add file transports if enabled
if (process.env.LOG_TO_FILE === 'true') {
  const retentionDays = process.env.LOG_RETENTION_DAYS || '30';
  
  transports.push(
    // Error log file - daily rotation
    new DailyRotateFile({
      filename: path.join(logsDir, 'error-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      format: fileFormat,
      maxSize: '20m',
      maxFiles: `${retentionDays}d`,
      zippedArchive: true,
    }),
    
    // Combined log file - daily rotation
    new DailyRotateFile({
      filename: path.join(logsDir, 'combined-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      format: fileFormat,
      maxSize: '20m',
      maxFiles: `${retentionDays}d`,
      zippedArchive: true,
    }),
    
    // HTTP requests log
    new DailyRotateFile({
      filename: path.join(logsDir, 'http-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'http',
      format: fileFormat,
      maxSize: '20m',
      maxFiles: '7d',
      zippedArchive: true,
    })
  );
}

// Create Winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'development' ? 'debug' : 'info'),
  levels: logLevels,
  format: fileFormat,
  transports,
  exitOnError: false,
});

// Additional methods for structured logging
export const loggers = {
  // System events
  system: {
    startup: (service: string) => logger.info(`🚀 ${service} started`, { service, event: 'startup' }),
    shutdown: (service: string) => logger.info(`🔌 ${service} shutdown`, { service, event: 'shutdown' }),
    error: (service: string, error: any) => logger.error(`❌ ${service} error`, { service, error: error.message, stack: error.stack }),
  },
  
  // User activities
  user: {
    login: (userId: number, ip: string) => logger.info(`👤 User login`, { userId, ip, event: 'login' }),
    logout: (userId: number) => logger.info(`👋 User logout`, { userId, event: 'logout' }),
    registration: (email: string, ip: string) => logger.info(`📝 User registration`, { email, ip, event: 'registration' }),
    failed_login: (email: string, ip: string) => logger.warn(`🚫 Failed login attempt`, { email, ip, event: 'failed_login' }),
  },
  
  // Course activities
  course: {
    enrollment: (userId: number, courseId: number) => logger.info(`📚 Course enrollment`, { userId, courseId, event: 'enrollment' }),
    completion: (userId: number, courseId: number, score: number) => logger.info(`🎓 Course completion`, { userId, courseId, score, event: 'completion' }),
    quiz_attempt: (userId: number, courseId: number, score: number) => logger.info(`❓ Quiz attempt`, { userId, courseId, score, event: 'quiz_attempt' }),
  },
  
  // Security events
  security: {
    suspicious_activity: (userId: number, activity: string, ip: string) => 
      logger.warn(`🔒 Suspicious activity detected`, { userId, activity, ip, event: 'suspicious_activity' }),
    access_denied: (userId: number, resource: string, ip: string) => 
      logger.warn(`🚫 Access denied`, { userId, resource, ip, event: 'access_denied' }),
    token_expired: (userId: number) => logger.info(`⏰ Token expired`, { userId, event: 'token_expired' }),
  },
  
  // API requests
  api: {
    request: (method: string, url: string, userId?: number, ip?: string) => 
      logger.http(`📡 API Request`, { method, url, userId, ip, event: 'api_request' }),
    response: (method: string, url: string, statusCode: number, duration: number) => 
      logger.http(`📤 API Response`, { method, url, statusCode, duration, event: 'api_response' }),
    error: (method: string, url: string, error: any, userId?: number) => 
      logger.error(`💥 API Error`, { method, url, userId, error: error.message, stack: error.stack }),
  },
  
  // Queue events
  queue: {
    job_added: (queue: string, jobId: string, type: string) => 
      logger.info(`📋 Job added to queue`, { queue, jobId, type, event: 'job_added' }),
    job_completed: (queue: string, jobId: string, duration: number) => 
      logger.info(`✅ Job completed`, { queue, jobId, duration, event: 'job_completed' }),
    job_failed: (queue: string, jobId: string, error: any) => 
      logger.error(`❌ Job failed`, { queue, jobId, error: error.message, event: 'job_failed' }),
  },
};

// Middleware for HTTP request logging
export const httpLoggerMiddleware = (req: any, res: any, next: any) => {
  const start = Date.now();
  const { method, url } = req;
  const userId = req.user?.userId;
  const ip = req.ip || req.connection.remoteAddress;
  
  loggers.api.request(method, url, userId, ip);
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    loggers.api.response(method, url, res.statusCode, duration);
  });
  
  next();
};

export default logger;