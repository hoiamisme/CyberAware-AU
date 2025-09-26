// src/pages/api/admin/course-completion-stats.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';

// Prisma client initialized via getPrismaClient

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    // Get the token from Authorization header
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Find admin user (simplified approach)
    const user = await prisma.user.findFirst({
      where: {
        role: 'admin'
      }
    });

    if (!user) {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    // Get all courses with their completion stats
    const courses = await prisma.course.findMany({
      include: {
        _count: {
          select: {
            enrollments: true,
            certificates: true,
            chapters: true
          }
        }
      }
    });

    // Calculate completion rate for each course
    const completionStats = courses.map(course => {
      const totalEnrollments = course._count.enrollments;
      const totalCertificates = course._count.certificates;
      
      let completionRate = 0;
      if (totalEnrollments > 0) {
        completionRate = Math.round((totalCertificates / totalEnrollments) * 100);
      }

      return {
        courseTitle: course.title,
        completionRate: completionRate,
        totalEnrollments,
        totalCertificates,
        totalChapters: course._count.chapters
      };
    });

    // Sort by completion rate (highest first)
    completionStats.sort((a, b) => b.completionRate - a.completionRate);

    res.status(200).json(completionStats);

  } catch (error) {
    console.error('Error fetching course completion stats:', error);
    res.status(500).json({ message: 'Internal server error' });
  } finally {
    if (prisma) { await prisma.$disconnect(); }
  }
}

