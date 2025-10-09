// src/pages/api/metrics.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { register } from '../../lib/metrics';
import { getMetrics } from '../../lib/monitoring';
import prisma from '../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Get monitoring metrics
    const monitoringMetrics = getMetrics();
    
    // Get database metrics
    const totalUsers = await prisma.user.count();
    const totalCourses = await prisma.course.count();
    const totalEnrollments = await prisma.enrollment.count();
    const totalQuizAttempts = await prisma.quizAttempt.count();
    
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const todayRegistrations = await prisma.user.count({
      where: {
        createdAt: {
          gte: startOfToday
        }
      }
    });
    
    const todayEnrollments = await prisma.enrollment.count({
      where: {
        enrolledAt: {
          gte: startOfToday
        }
      }
    });

    // Set Prometheus content type
    res.setHeader('Content-Type', 'text/plain; version=0.0.4');
    
    // Get Prometheus metrics + custom LMS metrics
    const prometheusMetrics = await register.metrics();
    
    const customMetrics = [
      `# HELP lms_users_total Total number of registered users`,
      `# TYPE lms_users_total gauge`,
      `lms_users_total ${totalUsers}`,
      '',
      `# HELP lms_users_registered_today Users registered today`,
      `# TYPE lms_users_registered_today gauge`,
      `lms_users_registered_today ${todayRegistrations}`,
      '',
      `# HELP lms_courses_total Total number of courses`,
      `# TYPE lms_courses_total gauge`,
      `lms_courses_total ${totalCourses}`,
      '',
      `# HELP lms_enrollments_total Total number of enrollments`,
      `# TYPE lms_enrollments_total gauge`,
      `lms_enrollments_total ${totalEnrollments}`,
      '',
      `# HELP lms_enrollments_today Enrollments created today`,
      `# TYPE lms_enrollments_today gauge`,
      `lms_enrollments_today ${todayEnrollments}`,
      '',
      `# HELP lms_quiz_attempts_total Total number of quiz attempts`,
      `# TYPE lms_quiz_attempts_total gauge`,
      `lms_quiz_attempts_total ${totalQuizAttempts}`,
      '',
      `# HELP lms_response_time_ms Average response time in milliseconds`,
      `# TYPE lms_response_time_ms gauge`,
      `lms_response_time_ms ${monitoringMetrics.avgResponseTime}`,
      '',
      `# HELP lms_errors_total Total number of errors in last hour`,
      `# TYPE lms_errors_total gauge`,
      `lms_errors_total ${monitoringMetrics.errorCount}`,
      '',
      `# HELP lms_system_health System health status (1 = healthy, 0.5 = warning, 0 = error)`,
      `# TYPE lms_system_health gauge`,
      `lms_system_health ${monitoringMetrics.errorCount > 10 ? 0 : monitoringMetrics.errorCount > 5 ? 0.5 : 1}`,
      ''
    ].join('\n');
    
    // Combine Prometheus metrics with custom LMS metrics
    res.status(200).send(prometheusMetrics + '\n' + customMetrics);
    
  } catch (error) {
    console.error('Error generating metrics:', error);
    res.status(500).json({ message: 'Error generating metrics' });
  }
}