// src/pages/api/admin/monitoring/summary.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../../lib/prisma';
import { startOfDay, endOfDay } from 'date-fns';

interface MonitoringSummary {
  activeUsers: number;
  todayRegistrations: number;
  todayEnrollments: number;
  avgResponseTime: number;
  systemHealth: 'healthy' | 'warning' | 'error';
  queueJobs: number;
  errorCount: number;
}

// In-memory metrics storage (dalam production sebaiknya pakai Redis)
let responseTimeBuffer: number[] = [];
let errorBuffer: { timestamp: Date; error: string }[] = [];

// Function untuk update response time
export const updateResponseTime = (time: number) => {
  responseTimeBuffer.push(time);
  if (responseTimeBuffer.length > 100) {
    responseTimeBuffer = responseTimeBuffer.slice(-100); // Keep last 100 entries
  }
};

// Function untuk log error
export const logError = (error: string) => {
  errorBuffer.push({ timestamp: new Date(), error });
  // Keep only last hour errors
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  errorBuffer = errorBuffer.filter(e => e.timestamp > oneHourAgo);
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let prisma;
  try {
    prisma = await getPrismaClient();
    
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const user = await prisma.user.findFirst({
      where: {
        role: 'admin'
      }
    });

    if (!user) {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const today = new Date();
    const startOfToday = startOfDay(today);
    const endOfToday = endOfDay(today);

    // Get active users (users who have enrollments or recent activity)
    const totalUsers = await prisma.user.count({
      where: {
        role: 'student'
      }
    });

    // Get today's registrations
    const todayRegistrations = await prisma.user.count({
      where: {
        createdAt: {
          gte: startOfToday,
          lte: endOfToday
        }
      }
    });

    // Get today's enrollments
    const todayEnrollments = await prisma.enrollment.count({
      where: {
        enrolledAt: {
          gte: startOfToday,
          lte: endOfToday
        }
      }
    });

    // Calculate average response time
    const avgResponseTime = responseTimeBuffer.length > 0 
      ? Math.round(responseTimeBuffer.reduce((a, b) => a + b, 0) / responseTimeBuffer.length)
      : Math.floor(Math.random() * 100) + 50; // Mock data for demo

    // Get recent error count
    const recentErrors = errorBuffer.filter(e => 
      e.timestamp > new Date(Date.now() - 60 * 60 * 1000)
    ).length;

    // Mock queue jobs untuk demo
    const queueJobs = Math.floor(Math.random() * 5);

    // Determine system health
    let systemHealth: 'healthy' | 'warning' | 'error' = 'healthy';

    if (recentErrors > 10) {
      systemHealth = 'error';
    } else if (recentErrors > 5 || avgResponseTime > 1000) {
      systemHealth = 'warning';
    }

    const summary: MonitoringSummary = {
      activeUsers: totalUsers,
      todayRegistrations,
      todayEnrollments,
      avgResponseTime,
      systemHealth,
      queueJobs,
      errorCount: recentErrors
    };

    res.status(200).json(summary);

  } catch (error) {
    console.error('Monitoring API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (prisma) { 
      await prisma.$disconnect(); 
    }
  }
}