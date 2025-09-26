// src/pages/api/enrollments/index.ts
import type { NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'
import { withAuth, AuthenticatedRequest } from '../../../lib/auth'

async function handler(
  req: AuthenticatedRequest,
  res: NextApiResponse
) {
  try {
    const userId = req.getUserId?.() || req.user?.userId
    if (!userId) {
      return res.status(401).json({ message: 'User ID not found' })
    }

    if (req.method === 'POST') {
      // Enroll user to course
      const { courseId } = req.body

      if (!courseId) {
        return res.status(400).json({ message: 'Course ID harus diisi' })
      }

      // Check if course exists
      const prisma = await getPrismaClient();
      const course = await prisma.course.findUnique({
        where: { id: courseId }
      })

      if (!course) {
        return res.status(404).json({ message: 'Kursus tidak ditemukan' })
      }

      // Check if already enrolled
      const existingEnrollment = await prisma.enrollment.findFirst({
        where: {
          userId: userId,
          courseId: courseId
        }
      })

      if (existingEnrollment) {
        return res.status(409).json({ message: 'Anda sudah terdaftar di kursus ini' })
      }

      // Create enrollment
      const enrollment = await prisma.enrollment.create({
        data: {
          userId: userId,
          courseId: courseId,
          progress: 0,
          status: 'started'
        },
        include: {
          course: {
            include: {
              chapters: true,
              quizzes: true
            }
          }
        }
      })

      res.status(201).json({
        message: 'Berhasil mendaftar ke kursus',
        enrollment
      })

    } else if (req.method === 'GET') {
      // Get user enrollments
      const prisma = await getPrismaClient();
      const enrollments = await prisma.enrollment.findMany({
        where: { userId: userId },
        include: {
          course: {
            include: {
              chapters: {
                orderBy: { order: 'asc' }
              },
              quizzes: true,
              _count: {
                select: {
                  chapters: true,
                  quizzes: true
                }
              }
            }
          }
        },
        orderBy: { enrolledAt: 'desc' }
      })

      res.status(200).json(enrollments)

    } else {
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('Enrollment API error:', error)
    if (error instanceof Error) {
      res.status(500).json({ message: error.message })
    } else {
      res.status(500).json({ message: 'Internal server error' })
    }
  }
}

export default withAuth(handler)

