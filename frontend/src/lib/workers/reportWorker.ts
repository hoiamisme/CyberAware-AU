// src/lib/workers/reportWorker.ts
import { Worker, Job } from 'bullmq';
import redis from '../redis';
import { ReportJobData } from '../queue';

// Report processor function
const processReport = async (job: Job<ReportJobData>) => {
  const { type, adminId, filters } = job.data;
  
  console.log(`📊 Processing report job: ${type} for admin ${adminId}`);
  
  try {
    switch (type) {
      case 'user_activity':
        await generateUserActivityReport(adminId, filters);
        break;
      case 'course_analytics':
        await generateCourseAnalyticsReport(adminId, filters);
        break;
      case 'system_stats':
        await generateSystemStatsReport(adminId, filters);
        break;
      default:
        throw new Error(`Unknown report type: ${type}`);
    }
    
    console.log(`✅ Report generated successfully: ${type} for admin ${adminId}`);
  } catch (error) {
    console.error(`❌ Report generation failed: ${type} for admin ${adminId}`, error);
    throw error;
  }
};

// Report generation functions
const generateUserActivityReport = async (adminId: number, filters: any) => {
  console.log(`Generating user activity report for admin ${adminId}`, filters);
  // Add actual report generation logic here
  await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate complex processing
};

const generateCourseAnalyticsReport = async (adminId: number, filters: any) => {
  console.log(`Generating course analytics report for admin ${adminId}`, filters);
  // Add actual analytics processing logic here
  await new Promise(resolve => setTimeout(resolve, 4000));
};

const generateSystemStatsReport = async (adminId: number, filters: any) => {
  console.log(`Generating system stats report for admin ${adminId}`, filters);
  // Add system statistics compilation logic here
  await new Promise(resolve => setTimeout(resolve, 2000));
};

// Create and start report worker (only if Redis available)
export const startReportWorker = () => {
  if (!redis) {
    console.log('ℹ️ Report worker not started (Redis disabled)');
    return null;
  }

  try {
    const worker = new Worker('report', processReport, {
      connection: redis,
      concurrency: 2, // Lower concurrency for resource-intensive tasks
    });

    worker.on('completed', (job) => {
      console.log(`✅ Report job ${job.id} completed`);
    });

    worker.on('failed', (job, err) => {
      console.error(`❌ Report job ${job?.id} failed:`, err);
    });

    worker.on('error', (err) => {
      console.error('❌ Report worker error:', err);
    });

    console.log('📊 Report worker started');
    return worker;
  } catch (error) {
    console.warn('⚠️ Failed to start report worker:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
};