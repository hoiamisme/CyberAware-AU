// src/lib/jobs/emailQueue.ts
import { Queue, Worker, Job } from 'bullmq';
import redis from '../redis';

// Define job types
interface EmailJobData {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

interface CertificateJobData {
  userId: number;
  courseId: number;
  userName: string;
  courseName: string;
}

interface NotificationJobData {
  userId: number;
  type: 'enrollment' | 'completion' | 'reminder';
  message: string;
}

// Create queues (only if Redis is available)
let emailQueue: Queue<EmailJobData> | null = null;
let certificateQueue: Queue<CertificateJobData> | null = null;
let notificationQueue: Queue<NotificationJobData> | null = null;
let emailWorker: Worker<EmailJobData> | null = null;
let certificateWorker: Worker<CertificateJobData> | null = null;
let notificationWorker: Worker<NotificationJobData> | null = null;

if (redis) {
  try {
    emailQueue = new Queue<EmailJobData>('email-queue', {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    });

    certificateQueue = new Queue<CertificateJobData>('certificate-queue', {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: 50,
        removeOnFail: 25,
        attempts: 2,
        backoff: {
          type: 'fixed',
          delay: 5000,
        },
      },
    });

    notificationQueue = new Queue<NotificationJobData>('notification-queue', {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: 200,
        removeOnFail: 100,
        attempts: 2,
      },
    });

    console.log('✅ Email queues initialized successfully');
  } catch (error) {
    console.warn('⚠️ Failed to initialize email queues:', error instanceof Error ? error.message : 'Unknown error');
  }
} else {
  console.log('ℹ️ Email queues disabled (Redis not available)');
}

// Export queues (can be null)
export { emailQueue, certificateQueue, notificationQueue };

// Initialize workers (only if Redis is available)
if (redis && emailQueue && certificateQueue && notificationQueue) {
  try {
    // Email worker
    emailWorker = new Worker<EmailJobData>('email-queue', async (job: Job<EmailJobData>) => {
      const { to, subject, template, data } = job.data;
      
      console.log(`📧 Processing email job ${job.id}: ${subject} to ${to}`);
      
      // Simulate email sending
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      // Mock email sending logic
      if (Math.random() > 0.9) { // 10% failure rate for testing
        throw new Error(`Failed to send email to ${to}`);
      }
      
      console.log(`✅ Email sent successfully to ${to}`);
      
      return { sent: true, to, subject };
    }, {
      connection: redis,
      concurrency: 5,
    });

    // Certificate generation worker
    certificateWorker = new Worker<CertificateJobData>('certificate-queue', async (job: Job<CertificateJobData>) => {
      const { userId, courseId, userName, courseName } = job.data;
      
      console.log(`🏆 Generating certificate for user ${userId} - course ${courseId}`);
      
      // Simulate certificate generation
      await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
      
      console.log(`✅ Certificate generated for ${userName} - ${courseName}`);
      
      return { generated: true, userId, courseId };
    }, {
      connection: redis,
      concurrency: 2,
    });

    // Notification worker
    notificationWorker = new Worker<NotificationJobData>('notification-queue', async (job: Job<NotificationJobData>) => {
      const { userId, type, message } = job.data;
      
      console.log(`🔔 Processing ${type} notification for user ${userId}: ${message}`);
      
      // Simulate notification sending
      await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
      
      console.log(`✅ Notification sent to user ${userId}`);
      
      return { sent: true, userId, type };
    }, {
      connection: redis,
      concurrency: 10,
    });

    // Event listeners for monitoring
    emailWorker.on('completed', (job) => {
      console.log(`📧 Email job ${job.id} completed`);
    });

    emailWorker.on('failed', (job, err) => {
      console.error(`❌ Email job ${job?.id} failed:`, err.message);
    });

    certificateWorker.on('completed', (job) => {
      console.log(`🏆 Certificate job ${job.id} completed`);
    });

    certificateWorker.on('failed', (job, err) => {
      console.error(`❌ Certificate job ${job?.id} failed:`, err.message);
    });

    notificationWorker.on('completed', (job) => {
      console.log(`🔔 Notification job ${job.id} completed`);
    });

    notificationWorker.on('failed', (job, err) => {
      console.error(`❌ Notification job ${job?.id} failed:`, err.message);
    });

    console.log('✅ Email workers initialized successfully');
  } catch (error) {
    console.warn('⚠️ Failed to initialize email workers:', error instanceof Error ? error.message : 'Unknown error');
  }
} else {
  console.log('ℹ️ Email workers disabled (Redis not available)');
}

// Job helper functions with graceful fallback
export const addEmailJob = async (data: EmailJobData, options?: any) => {
  if (!emailQueue) {
    console.log('ℹ️ Email job skipped (queue disabled):', data.subject, 'to', data.to);
    return null;
  }
  
  try {
    return await emailQueue.add('send-email', data, options);
  } catch (error) {
    console.warn('⚠️ Failed to add email job:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
};

export const addCertificateJob = async (data: CertificateJobData, options?: any) => {
  if (!certificateQueue) {
    console.log('ℹ️ Certificate job skipped (queue disabled) for user:', data.userId);
    return null;
  }
  
  try {
    return await certificateQueue.add('generate-certificate', data, options);
  } catch (error) {
    console.warn('⚠️ Failed to add certificate job:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
};

export const addNotificationJob = async (data: NotificationJobData, options?: any) => {
  if (!notificationQueue) {
    console.log('ℹ️ Notification job skipped (queue disabled):', data.type, 'for user', data.userId);
    return null;
  }
  
  try {
    return await notificationQueue.add('send-notification', data, options);
  } catch (error) {
    console.warn('⚠️ Failed to add notification job:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
};

// Queue monitoring with graceful fallback
export const getQueueStats = async () => {
  if (!emailQueue || !certificateQueue || !notificationQueue) {
    console.log('ℹ️ Queue stats unavailable (queues disabled)');
    return {
      email: { waiting: 0, active: 0, completed: 0, failed: 0 },
      certificate: { waiting: 0, active: 0, completed: 0, failed: 0 },
      notification: { waiting: 0, active: 0, completed: 0, failed: 0 },
      total: { waiting: 0, active: 0, completed: 0, failed: 0 }
    };
  }

  try {
    const [emailStats, certificateStats, notificationStats] = await Promise.all([
      emailQueue.getJobCounts(),
      certificateQueue.getJobCounts(),
      notificationQueue.getJobCounts(),
    ]);

    return {
      email: emailStats,
      certificate: certificateStats,
      notification: notificationStats,
      total: {
        waiting: emailStats.waiting + certificateStats.waiting + notificationStats.waiting,
        active: emailStats.active + certificateStats.active + notificationStats.active,
        completed: emailStats.completed + certificateStats.completed + notificationStats.completed,
        failed: emailStats.failed + certificateStats.failed + notificationStats.failed,
      }
    };
  } catch (error) {
    console.warn('⚠️ Failed to get queue stats:', error instanceof Error ? error.message : 'Unknown error');
    return {
      email: { waiting: 0, active: 0, completed: 0, failed: 0 },
      certificate: { waiting: 0, active: 0, completed: 0, failed: 0 },
      notification: { waiting: 0, active: 0, completed: 0, failed: 0 },
      total: { waiting: 0, active: 0, completed: 0, failed: 0 }
    };
  }
};

// Export workers (can be null)
export { emailWorker, certificateWorker, notificationWorker };