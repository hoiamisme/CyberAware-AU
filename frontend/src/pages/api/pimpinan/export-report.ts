// src/pages/api/pimpinan/export-report.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import jwt from 'jsonwebtoken';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Get token from header
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    // Determine user role - CHECK DEMO TOKENS FIRST (NO JWT VERIFY)
    let userId = 0;
    let userRole = '';
    const isDemoToken = token.startsWith('demo-');

    if (isDemoToken) {
      // Handle all demo tokens WITHOUT jwt.verify
      if (token === 'demo-pimpinan-token-12345') {
        console.log('[DEMO MODE] Using demo pimpinan token for export');
        userId = 11; // pimpinan user ID
        userRole = 'pimpinan';
      } else if (token === 'demo-admin-token-12345') {
        console.log('[DEMO MODE] Using demo admin token for export');
        userId = 1;
        userRole = 'admin';
      } else if (token === 'demo-user-token-12345') {
        console.log('[DEMO MODE] Using demo user token for export');
        userId = 2;
        userRole = 'user';
      } else {
        return res.status(401).json({ message: 'Invalid demo token' });
      }
    } else {
      // Only verify JWT for NON-demo tokens
      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET || 'cyberaware-secret-key-2025'
        ) as { userId: number; role: string };
        userId = decoded.userId;
        userRole = decoded.role;
        console.log('[JWT MODE] Verified real JWT token for role:', userRole);
      } catch (jwtError) {
        console.error('[JWT ERROR] Failed to verify token:', jwtError);
        return res.status(401).json({ message: 'Invalid or expired token' });
      }
    }

    // Validate role permissions
    if (userRole !== 'pimpinan' && userRole !== 'admin') {
      return res.status(403).json({ 
        message: 'Forbidden: Pimpinan or Admin access required',
        yourRole: userRole 
      });
    }

    console.log('[AUTH SUCCESS] User role validated for export:', userRole);

    const prisma = await getPrismaClient();

    // Use SAME query structure as statistics endpoint for consistency
    const [
      totalUsers,
      totalCourses,
      totalCertificates,
      totalEnrollments,
      completedEnrollments,
      activeUsers,
      quizAttempts
    ] = await Promise.all([
      // Total users (exclude admin and pimpinan)
      prisma.user.count({
        where: {
          role: {
            notIn: ['admin', 'pimpinan']
          }
        }
      }),
      
      // Total courses
      prisma.course.count(),
      
      // Total certificates issued
      prisma.certificate.count(),
      
      // Total enrollments
      prisma.enrollment.count(),
      
      // Completed enrollments (progress = 100)
      prisma.enrollment.count({
        where: { progress: 100 }
      }),
      
      // Active users (enrolled in at least 1 course)
      prisma.enrollment.groupBy({
        by: ['userId'],
        _count: true
      }),
      
      // Quiz attempts
      prisma.quizAttempt.groupBy({
        by: ['courseId'],
        _count: true,
        _avg: {
          score: true
        }
      })
    ]);

    // Calculate completion rate
    const completionRate = totalEnrollments > 0 
      ? Math.round((completedEnrollments / totalEnrollments) * 100) 
      : 0;

    // Active users count
    const activeUsersCount = activeUsers.length;

    // Get user enrollments per course
    const enrollmentsPerCourse = await prisma.enrollment.groupBy({
      by: ['courseId'],
      _count: true
    });

    // Get course details with enrollments
    const coursesWithStats = await Promise.all(
      enrollmentsPerCourse.map(async (item) => {
        const course = await prisma.course.findUnique({
          where: { id: item.courseId },
          select: { id: true, title: true, level: true }
        });
        
        const completed = await prisma.enrollment.count({
          where: { 
            courseId: item.courseId,
            progress: 100 
          }
        });

        const quizData = quizAttempts.find(q => q.courseId === item.courseId);

        return {
          courseId: item.courseId,
          courseName: course?.title || 'Unknown',
          level: course?.level || 'unknown',
          totalEnrolled: item._count,
          completed: completed,
          completionRate: Math.round((completed / item._count) * 100),
          averageQuizScore: quizData?._avg.score || 0,
          totalQuizAttempts: quizData?._count || 0
        };
      })
    );

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivity = {
      newEnrollments: await prisma.enrollment.count({
        where: { enrolledAt: { gte: sevenDaysAgo } }
      }),
      newCertificates: await prisma.certificate.count({
        where: { issuedAt: { gte: sevenDaysAgo } }
      }),
      quizAttempts: await prisma.quizAttempt.count({
        where: { attemptedAt: { gte: sevenDaysAgo } }
      })
    };

    // Response data - SAME structure as statistics endpoint
    const reportData = {
      summary: {
        totalUsers,
        totalCourses,
        totalCertificates,
        completionRate,
        activeUsers: activeUsersCount
      },
      courses: coursesWithStats,
      recentActivity,
      generatedAt: new Date().toISOString()
    };

    // Return JSON data (frontend will generate PDF)
    res.status(200).json(reportData);

  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}
