// src/lib/workers/notificationWorker.ts
import { Worker, Job } from 'bullmq';
import redis from '../redis';
import { NotificationJobData } from '../queue';

// Notification processor function
const processNotification = async (job: Job<NotificationJobData>) => {
  const { type, userId, data } = job.data;
  
  console.log(`🔔 Processing notification job: ${type} for user ${userId}`);
  
  try {
    switch (type) {
      case 'enrollment':
        await handleEnrollmentNotification(userId, data);
        break;
      case 'quiz_completion':
        await handleQuizCompletionNotification(userId, data);
        break;
      case 'course_completion':
        await handleCourseCompletionNotification(userId, data);
        break;
      default:
        throw new Error(`Unknown notification type: ${type}`);
    }
    
    console.log(`✅ Notification processed successfully: ${type} for user ${userId}`);
  } catch (error) {
    console.error(`❌ Notification processing failed: ${type} for user ${userId}`, error);
    throw error;
  }
};

// Notification handlers
const handleEnrollmentNotification = async (userId: number, data: any) => {
  console.log(`Handling enrollment notification for user ${userId}`, data);
  // Add your notification logic here (push notifications, in-app notifications, etc.)
  await new Promise(resolve => setTimeout(resolve, 500));
};

const handleQuizCompletionNotification = async (userId: number, data: any) => {
  console.log(`Handling quiz completion notification for user ${userId}`, data);
  // Add logic for quiz completion notifications
  await new Promise(resolve => setTimeout(resolve, 300));
};

const handleCourseCompletionNotification = async (userId: number, data: any) => {
  console.log(`Handling course completion notification for user ${userId}`, data);
  // Add logic for course completion notifications (badges, achievements, etc.)
  await new Promise(resolve => setTimeout(resolve, 700));
};

// Create and start notification worker (only if Redis available)
export const startNotificationWorker = () => {
  if (!redis) {
    console.log('ℹ️ Notification worker not started (Redis disabled)');
    return null;
  }

  try {
    const worker = new Worker('notification', processNotification, {
      connection: redis,
      concurrency: 10,
    });

    worker.on('completed', (job) => {
      console.log(`✅ Notification job ${job.id} completed`);
    });

    worker.on('failed', (job, err) => {
      console.error(`❌ Notification job ${job?.id} failed:`, err);
    });

    worker.on('error', (err) => {
      console.error('❌ Notification worker error:', err);
    });

    console.log('🔔 Notification worker started');
    return worker;
  } catch (error) {
    console.warn('⚠️ Failed to start notification worker:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
};