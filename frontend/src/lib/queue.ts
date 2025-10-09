// src/lib/queue.ts
import { Queue, Worker, Job } from 'bullmq';
import redis from './redis';

// Define job types
export interface EmailJobData {
  type: 'welcome' | 'certificate' | 'password_reset';
  to: string;
  subject: string;
  data: any;
}

export interface NotificationJobData {
  type: 'enrollment' | 'quiz_completion' | 'course_completion';
  userId: number;
  data: any;
}

export interface ReportJobData {
  type: 'user_activity' | 'course_analytics' | 'system_stats';
  adminId: number;
  filters: any;
}

// Create queues only if Redis is available
let emailQueue: Queue | null = null;
let notificationQueue: Queue | null = null;
let reportQueue: Queue | null = null;

if (redis) {
  try {
    emailQueue = new Queue('email', { 
      connection: redis,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: 10,
        removeOnFail: 5,
      }
    });

    notificationQueue = new Queue('notification', { 
      connection: redis,
      defaultJobOptions: {
        attempts: 2,
        backoff: {
          type: 'fixed',
          delay: 1000,
        },
        removeOnComplete: 20,
        removeOnFail: 10,
      }
    });

    reportQueue = new Queue('report', { 
      connection: redis,
      defaultJobOptions: {
        attempts: 1,
        removeOnComplete: 5,
        removeOnFail: 3,
      }
    });

    console.log('📋 Queue system initialized with Redis');
  } catch (error) {
    console.warn('⚠️ Queue system failed to initialize:', error);
  }
} else {
  console.log('ℹ️ Queue system disabled (Redis not available)');
}

// Queue management functions with graceful fallback
export const addEmailJob = async (data: EmailJobData, options = {}) => {
  if (!emailQueue) {
    console.log(`ℹ️ Email job skipped (queue disabled): ${data.type} to ${data.to}`);
    return null;
  }
  
  try {
    return await emailQueue.add('send-email', data, {
      priority: data.type === 'password_reset' ? 1 : 5,
      ...options
    });
  } catch (error) {
    console.warn('⚠️ Failed to add email job:', error);
    return null;
  }
};

export const addNotificationJob = async (data: NotificationJobData, options = {}) => {
  if (!notificationQueue) {
    console.log(`ℹ️ Notification job skipped (queue disabled): ${data.type} for user ${data.userId}`);
    return null;
  }
  
  try {
    return await notificationQueue.add('send-notification', data, options);
  } catch (error) {
    console.warn('⚠️ Failed to add notification job:', error);
    return null;
  }
};

export const addReportJob = async (data: ReportJobData, options = {}) => {
  if (!reportQueue) {
    console.log(`ℹ️ Report job skipped (queue disabled): ${data.type}`);
    return null;
  }
  
  try {
    return await reportQueue.add('generate-report', data, {
      delay: 1000,
      ...options
    });
  } catch (error) {
    console.warn('⚠️ Failed to add report job:', error);
    return null;
  }
};

// Queue health check
export const getQueueHealth = async () => {
  if (!emailQueue || !notificationQueue || !reportQueue) {
    return {
      status: 'disabled',
      message: 'Queue system is disabled (Redis not available)'
    };
  }

  try {
    const emailStats = await emailQueue.getJobCounts();
    const notificationStats = await notificationQueue.getJobCounts();
    const reportStats = await reportQueue.getJobCounts();

    return {
      status: 'active',
      email: emailStats,
      notification: notificationStats,
      report: reportStats,
      redis: redis?.status || 'unknown',
    };
  } catch (error) {
    console.error('Queue health check error:', error);
    return {
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export { emailQueue, notificationQueue, reportQueue };