// src/lib/workers/emailWorker.ts
import { Worker, Job } from 'bullmq';
import redis from '../redis';
import { EmailJobData } from '../queue';
import { loggers } from '../logger';
import { metricsHelpers } from '../metrics';

// Email processor function
const processEmail = async (job: Job<EmailJobData>) => {
  const startTime = Date.now();
  const { type, to, subject, data } = job.data;
  
  loggers.queue.job_added('email', job.id || 'unknown', type);
  
  try {
    // Simulate email sending (replace with actual email service)
    switch (type) {
      case 'welcome':
        await sendWelcomeEmail(to, data);
        break;
      case 'certificate':
        await sendCertificateEmail(to, subject, data);
        break;
      case 'password_reset':
        await sendPasswordResetEmail(to, data);
        break;
      default:
        throw new Error(`Unknown email type: ${type}`);
    }
    
    const duration = (Date.now() - startTime) / 1000;
    loggers.queue.job_completed('email', job.id || 'unknown', Date.now() - (job.processedOn || Date.now()));
    metricsHelpers.trackQueueJob('email', type, duration, true);
  } catch (error) {
    const duration = (Date.now() - startTime) / 1000;
    loggers.queue.job_failed('email', job.id || 'unknown', error);
    metricsHelpers.trackQueueJob('email', type, duration, false);
    throw error;
  }
};

// Mock email functions (replace with actual email service integration)
const sendWelcomeEmail = async (to: string, data: any) => {
  // Replace with actual email service (SendGrid, Nodemailer, etc.)
  loggers.system.startup(`Sending welcome email to ${to}`);
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate delay
};

const sendCertificateEmail = async (to: string, subject: string, data: any) => {
  loggers.system.startup(`Sending certificate email to ${to} with subject: ${subject}`);
  await new Promise(resolve => setTimeout(resolve, 1500));
};

const sendPasswordResetEmail = async (to: string, data: any) => {
  loggers.system.startup(`Sending password reset email to ${to}`);
  await new Promise(resolve => setTimeout(resolve, 800));
};

// Create and start email worker (only if Redis available)
export const startEmailWorker = () => {
  if (!redis) {
    console.log('ℹ️ Email worker not started (Redis disabled)');
    return null;
  }

  try {
    const worker = new Worker('email', processEmail, {
      connection: redis,
      concurrency: 5,
    });

    worker.on('completed', (job) => {
      loggers.queue.job_completed('email', job.id || 'unknown', Date.now() - (job.processedOn || Date.now()));
    });

    worker.on('failed', (job, err) => {
      loggers.queue.job_failed('email', job?.id || 'unknown', err);
    });

    worker.on('error', (err) => {
      loggers.system.error('EmailWorker', err);
    });

    loggers.system.startup('Email worker started');
    return worker;
  } catch (error) {
    console.warn('⚠️ Failed to start email worker:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
};