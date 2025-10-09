// src/lib/metrics.ts
import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';

// Use global variable to prevent duplicate initialization in development
declare global {
  var __metricsInitialized: boolean | undefined;
  var __customMetrics: any | undefined;
}

// Initialize default metrics only once
if (!global.__metricsInitialized) {
  // Clear any existing metrics to prevent conflicts
  register.clear();
  
  // Collect default metrics (CPU, memory, etc.)
  collectDefaultMetrics({ 
    gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5],
  });
  
  global.__metricsInitialized = true;
}

// Custom metrics for LMS application (with singleton pattern)
// Use global variable to persist across hot reloads
if (!global.__customMetrics) {
  global.__customMetrics = {
    // HTTP request metrics
    httpRequestsTotal: new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
    }),

    httpRequestDuration: new Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.001, 0.005, 0.015, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 1.0, 5.0, 10.0],
    }),

    // User activity metrics
    userRegistrations: new Counter({
      name: 'user_registrations_total',
      help: 'Total number of user registrations',
      labelNames: ['status'],
    }),

    userLogins: new Counter({
      name: 'user_logins_total',
      help: 'Total number of user login attempts',
      labelNames: ['status', 'role'],
    }),

    activeUsers: new Gauge({
      name: 'active_users_current',
      help: 'Current number of active users',
      labelNames: ['role'],
    }),

    // Course metrics
    courseEnrollments: new Counter({
      name: 'course_enrollments_total',
      help: 'Total number of course enrollments',
      labelNames: ['course_id'],
    }),

    courseCompletions: new Counter({
      name: 'course_completions_total',
      help: 'Total number of course completions',
      labelNames: ['course_id'],
    }),

    quizAttempts: new Counter({
      name: 'quiz_attempts_total',
      help: 'Total number of quiz attempts',
      labelNames: ['course_id', 'status'],
    }),

    averageQuizScore: new Histogram({
      name: 'quiz_scores',
      help: 'Distribution of quiz scores',
      labelNames: ['course_id'],
      buckets: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    }),

    // System metrics
    databaseConnections: new Gauge({
      name: 'database_connections_active',
      help: 'Number of active database connections',
    }),

    redisConnections: new Gauge({
      name: 'redis_connections_active',
      help: 'Number of active Redis connections',
    }),

    // Queue metrics
    queueJobs: new Gauge({
      name: 'queue_jobs_total',
      help: 'Number of jobs in queue',
      labelNames: ['queue', 'status'],
    }),

    queueJobDuration: new Histogram({
      name: 'queue_job_duration_seconds',
      help: 'Job processing duration in seconds',
      labelNames: ['queue', 'job_type'],
      buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60, 120, 300],
    }),

    queueJobsProcessed: new Counter({
      name: 'queue_jobs_processed_total',
      help: 'Total number of processed queue jobs',
      labelNames: ['queue', 'job_type', 'status'],
    }),

    // Error metrics
    applicationErrors: new Counter({
      name: 'application_errors_total',
      help: 'Total number of application errors',
      labelNames: ['type', 'severity'],
    }),

    // Security metrics
    securityEvents: new Counter({
      name: 'security_events_total',
      help: 'Total number of security events',
      labelNames: ['event_type', 'severity'],
    }),
  };
}

// Export custom metrics (use global to persist across hot reloads)
export const metrics = global.__customMetrics || {};

// Helper functions to update metrics with graceful fallback
export const metricsHelpers = {
  // Track HTTP requests
  trackHttpRequest: (method: string, route: string, statusCode: number, duration: number) => {
    if (!metrics.httpRequestsTotal) {
      console.log('ℹ️ HTTP request metric skipped (metrics disabled)');
      return;
    }
    metrics.httpRequestsTotal.inc({ method, route, status_code: statusCode });
    metrics.httpRequestDuration.observe({ method, route, status_code: statusCode }, duration);
  },

  // Track user activities
  trackUserRegistration: (success: boolean) => {
    if (!metrics.userRegistrations) {
      console.log('ℹ️ User registration metric skipped (metrics disabled)');
      return;
    }
    metrics.userRegistrations.inc({ status: success ? 'success' : 'failed' });
  },

  trackUserLogin: (success: boolean, role: string) => {
    if (!metrics.userLogins) {
      console.log('ℹ️ User login metric skipped (metrics disabled)');
      return;
    }
    metrics.userLogins.inc({ status: success ? 'success' : 'failed', role });
  },

  updateActiveUsers: (role: string, count: number) => {
    if (!metrics.activeUsers) {
      console.log('ℹ️ Active users metric skipped (metrics disabled)');
      return;
    }
    metrics.activeUsers.set({ role }, count);
  },

  // Track course activities
  trackCourseEnrollment: (courseId: string) => {
    if (!metrics.courseEnrollments) {
      console.log('ℹ️ Course enrollment metric skipped (metrics disabled)');
      return;
    }
    metrics.courseEnrollments.inc({ course_id: courseId });
  },

  trackCourseCompletion: (courseId: string) => {
    if (!metrics.courseCompletions) {
      console.log('ℹ️ Course completion metric skipped (metrics disabled)');
      return;
    }
    metrics.courseCompletions.inc({ course_id: courseId });
  },

  trackQuizAttempt: (courseId: string, score: number, passed: boolean) => {
    if (!metrics.quizAttempts || !metrics.averageQuizScore) {
      console.log('ℹ️ Quiz attempt metric skipped (metrics disabled)');
      return;
    }
    metrics.quizAttempts.inc({ course_id: courseId, status: passed ? 'passed' : 'failed' });
    metrics.averageQuizScore.observe({ course_id: courseId }, score);
  },

  // Track system metrics
  updateDatabaseConnections: (count: number) => {
    if (!metrics.databaseConnections) {
      console.log('ℹ️ Database connections metric skipped (metrics disabled)');
      return;
    }
    metrics.databaseConnections.set(count);
  },

  updateRedisConnections: (count: number) => {
    if (!metrics.redisConnections) {
      console.log('ℹ️ Redis connections metric skipped (metrics disabled)');
      return;
    }
    metrics.redisConnections.set(count);
  },

  // Track queue metrics
  updateQueueJobs: (queue: string, status: string, count: number) => {
    if (!metrics.queueJobs) {
      console.log('ℹ️ Queue jobs metric skipped (metrics disabled)');
      return;
    }
    metrics.queueJobs.set({ queue, status }, count);
  },

  trackQueueJob: (queue: string, jobType: string, duration: number, success: boolean) => {
    if (!metrics.queueJobDuration || !metrics.queueJobsProcessed) {
      console.log('ℹ️ Queue job metric skipped (metrics disabled)');
      return;
    }
    metrics.queueJobDuration.observe({ queue, job_type: jobType }, duration);
    metrics.queueJobsProcessed.inc({ 
      queue, 
      job_type: jobType, 
      status: success ? 'completed' : 'failed' 
    });
  },

  // Track errors
  trackError: (type: string, severity: 'low' | 'medium' | 'high' | 'critical') => {
    if (!metrics.applicationErrors) {
      console.log('ℹ️ Error metric skipped (metrics disabled)');
      return;
    }
    metrics.applicationErrors.inc({ type, severity });
  },

  // Track security events
  trackSecurityEvent: (eventType: string, severity: 'info' | 'warning' | 'critical') => {
    if (!metrics.securityEvents) {
      console.log('ℹ️ Security event metric skipped (metrics disabled)');
      return;
    }
    metrics.securityEvents.inc({ event_type: eventType, severity });
  },
};

// Export the registry for the metrics endpoint
export { register };

export default metrics;