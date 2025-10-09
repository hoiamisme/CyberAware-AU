// src/pages/api/enrollments/me.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'
import { withAuth, AuthenticatedRequest } from '../../../lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  return withAuth(getMyEnrollments)(req, res)
}

async function getMyEnrollments(req: AuthenticatedRequest, res: NextApiResponse) {
  try {
    // Ensure database connection
    const prisma = await getPrismaClient();
    
    const userId = req.user!.userId
    
    const enrollments = await prisma.enrollment.findMany({
      where: {
        userId: userId
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            description: true,
            level: true,
            duration: true,
            chapters: {
              select: {
                id: true,
                title: true,
                order: true
              },
              orderBy: {
                order: 'asc'
              }
            },
            quizzes: {
              select: {
                id: true,
                question: true
              }
            }
          }
        }
      },
      orderBy: {
        enrolledAt: 'desc'
      }
    })

    // Fetch certificates separately for this user
    const userCertificates = await prisma.certificate.findMany({
      where: {
        userId: userId
      },
      select: {
        id: true,
        courseId: true,
        issuedAt: true
      }
    })

    // Create a Set of courseIds that have certificates
    const courseIdsWithCerts = new Set(userCertificates.map(cert => cert.courseId))

    // Transform data for frontend compatibility
    const transformedEnrollments = enrollments.map((enrollment: any) => {
      const hasCert = courseIdsWithCerts.has(enrollment.courseId)
      
      return {
        id: enrollment.id,
        courseId: enrollment.courseId,
        course: enrollment.course,
        progressPct: enrollment.progress,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        updatedAt: new Date(),
        hasCertificate: hasCert
      }
    })
    
    res.status(200).json(transformedEnrollments)
  } catch (error) {
    console.error('Error fetching enrollments:', error)
    res.status(500).json({ message: 'Gagal memuat data kursus' })
  }
}

