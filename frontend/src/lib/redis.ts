// src/lib/redis.ts
import Redis from 'ioredis';

// Check if Redis should be enabled (default: disabled for development)
const REDIS_ENABLED = process.env.REDIS_ENABLED === 'true';

let redis: Redis | null = null;

// Only initialize Redis if explicitly enabled
if (REDIS_ENABLED) {
  redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
    maxRetriesPerRequest: 3,
    enableReadyCheck: false,
    lazyConnect: true,
    retryStrategy: (times) => {
      // Stop retrying after 3 attempts
      if (times > 3) {
        console.warn('⚠️ Redis connection failed after 3 attempts. Running without Redis cache.');
        return null;
      }
      return Math.min(times * 100, 2000);
    }
  });

  redis.on('connect', () => {
    console.log('✅ Connected to Redis');
  });

  redis.on('error', (err) => {
    console.warn('⚠️ Redis connection error (app will continue without cache):', err.message);
  });

  redis.on('ready', () => {
    console.log('🚀 Redis is ready');
  });

  redis.on('close', () => {
    console.log('🔌 Redis connection closed');
  });
} else {
  console.log('ℹ️ Redis is disabled. Set REDIS_ENABLED=true in .env to enable caching.');
}

// Helper function to safely use Redis
export const useRedis = async <T>(
  operation: (client: Redis) => Promise<T>,
  fallback: () => Promise<T>
): Promise<T> => {
  if (!redis || !REDIS_ENABLED) {
    return fallback();
  }

  try {
    return await operation(redis);
  } catch (error) {
    console.warn('⚠️ Redis operation failed, using fallback:', error);
    return fallback();
  }
};

export default redis;