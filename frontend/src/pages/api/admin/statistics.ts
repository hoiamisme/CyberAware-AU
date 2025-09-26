// src/pages/api/admin/statistics.ts - Admin Statistics API
import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'
import jwt from 'jsonwebtoken'
import { applySecurityHeaders } from '../../../lib/security'

// Prisma client initialized via getPrismaClient

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  // Apply security headers
  applySecurityHeaders(res)
  
  if (req.method === 'GET') {
    return getStatistics(req, res)
  } else {
    res.setHeader('Allow', ['GET'])
    return res.status(405).json({ error: 'Method not allowed' })
  }
}

// Verify admin authentication
async function verifyAdmin(req: NextApiRequest): Promise<{ userId: number } | null> {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    
    if (!token) {
      return null
    }

    let decoded: any

    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, role: 'admin' }
    } else {
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
      } catch (error) {
        return null
      }
    }
    
    const prisma = await getPrismaClient();
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true }
    })

    if (!user || user.role !== 'admin') {
      return null
    }

    return { userId: user.id }
  } catch (error) {
    return null
  }
}

// GET /api/admin/statistics - Get comprehensive statistics
async function getStatistics(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    const prisma = await getPrismaClient();
    
    // Get overview statistics
    const [
      totalUsers,
      totalCourses,
      totalChapters,
      totalQuizzes,
      totalEnrollments,
      totalCertificates,
      totalEbooks
    ] = await Promise.all([
      prisma.user.count(),
      prisma.course.count(),
      prisma.chapter.count(),
      prisma.quiz.count(),
      prisma.enrollment.count(),
      prisma.certificate.count(),
      prisma.ebook.count()
    ])

    // Get user statistics
    const userStats = await prisma.user.groupBy({
      by: ['role'],
      _count: {
        id: true
      }
    })

    // Get enrollment statistics by course
    const enrollmentsByCourse = await prisma.enrollment.groupBy({
      by: ['courseId'],
      _count: {
        id: true
      },
      _avg: {
        progress: true
      }
    })

    // Get recent enrollments with user and course details
    const recentEnrollments = await prisma.enrollment.findMany({
      take: 10,
      orderBy: {
        enrolledAt: 'desc'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            rank: true,
            unit: true
          }
        },
        course: {
          select: {
            id: true,
            title: true,
            level: true
          }
        }
      }
    })

    // Get course completion statistics
    const courseStats = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        level: true,
        duration: true,
        createdAt: true,
        _count: {
          select: {
            enrollments: true,
            certificates: true,
            chapters: true,
            quizzes: true
          }
        }
      }
    })

    // Calculate completion rates
    const courseStatsWithRates = courseStats.map((course: any) => ({
      ...course,
      completionRate: course._count.enrollments > 0 
        ? Math.round((course._count.certificates / course._count.enrollments) * 100)
        : 0
    }))

    // Get user progress data (last 10 active users)
    const userProgress = await prisma.enrollment.findMany({
      take: 10,
      orderBy: {
        enrolledAt: 'desc'
      },
      where: {
        progress: {
          gt: 0
        }
      },
      include: {
        user: {
          select: {
            name: true,
            rank: true,
            unit: true
          }
        },
        course: {
          select: {
            title: true,
            level: true
          }
        }
      }
    })

    // Get ebook statistics
    const ebookStats = await prisma.ebook.groupBy({
      by: ['category'],
      _count: {
        id: true
      }
    })

    const statistics = {
      overview: {
        totalUsers,
        totalCourses,
        totalChapters,
        totalQuizzes,
        totalEnrollments,
        totalCertificates,
        totalEbooks,
        activeUsers: userStats.find((s: any) => s.role === 'student')?._count.id || 0,
        adminUsers: userStats.find((s: any) => s.role === 'admin')?._count.id || 0
      },
      userStats: userStats.map((stat: any) => ({
        role: stat.role,
        count: stat._count.id
      })),
      courseStats: courseStatsWithRates,
      userProgress: userProgress.map((enrollment: any) => ({
        userName: enrollment.user.name,
        userRank: enrollment.user.rank,
        userUnit: enrollment.user.unit,
        courseTitle: enrollment.course.title,
        courseLevel: enrollment.course.level,
        progress: enrollment.progress,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt
      })),
      enrollmentsByDate: recentEnrollments.map((enrollment: any) => ({
        date: enrollment.enrolledAt.toISOString().split('T')[0],
        courseName: enrollment.course.title,
        userName: enrollment.user.name,
        userRank: enrollment.user.rank,
        progress: enrollment.progress
      })),
      ebookStats: ebookStats.map((stat: any) => ({
        category: stat.category,
        count: stat._count.id
      }))
    }

    res.status(200).json(statistics)
  } catch (error) {
    console.error('Error fetching statistics:', error)
    res.status(500).json({ error: 'Gagal memuat data statistik' })
  }
}

