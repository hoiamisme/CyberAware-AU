// src/lib/startup.ts
import { loggers } from './logger';
import { startEmailWorker } from './workers/emailWorker';
import { startNotificationWorker } from './workers/notificationWorker';
import { startReportWorker } from './workers/reportWorker';
import redis from './redis';

let workersStarted = false;

export async function initializeApp() {
  try {
    // Log application startup
    loggers.system.startup('CyberAware LMS Application');
    
    // Initialize Redis connection (optional)
    if (redis) {
      try {
        loggers.system.startup('Connecting to Redis');
        await redis.ping();
        loggers.system.startup('Redis connected successfully');
      } catch (redisError) {
        loggers.system.startup('Redis connection failed - continuing without cache');
        console.warn('⚠️ Redis not available, app will run without caching');
      }
    } else {
      loggers.system.startup('Redis is disabled - running without cache');
    }
    
    // Start background workers (only in production or when explicitly needed)
    if (process.env.NODE_ENV === 'production' || process.env.START_WORKERS === 'true') {
      if (!workersStarted && redis) {
        loggers.system.startup('Starting background workers');
        
        // Start all workers
        startEmailWorker();
        startNotificationWorker();
        startReportWorker();
        
        workersStarted = true;
        loggers.system.startup('All background workers started successfully');
      } else if (!redis) {
        loggers.system.startup('Background workers disabled - Redis not available');
      }
    } else {
      loggers.system.startup('Background workers disabled in development mode');
    }
    
    // Log successful initialization
    loggers.system.startup('Application initialized successfully');
    
    return true;
  } catch (error) {
    loggers.system.error('Application initialization', error);
    // Don't throw error, let app continue without Redis
    console.warn('⚠️ Application initialized with warnings');
    return false;
  }
}

export async function shutdownApp() {
  try {
    loggers.system.shutdown('CyberAware LMS Application');
    
    // Close database connections, workers, etc.
    // This will be called on process termination
    
    loggers.system.shutdown('Application shutdown completed');
  } catch (error) {
    loggers.system.error('Application shutdown', error);
  }
}

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\n🔄 Received SIGINT, shutting down gracefully...');
  await shutdownApp();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🔄 Received SIGTERM, shutting down gracefully...');
  await shutdownApp();
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  loggers.system.error('Uncaught Exception', error);
  console.error('💥 Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  loggers.system.error('Unhandled Rejection', reason as any);
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

export default { initializeApp, shutdownApp };