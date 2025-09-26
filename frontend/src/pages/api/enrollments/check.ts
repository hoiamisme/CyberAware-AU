// src/pages/api/enrollments/check.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'
import { withAuth, AuthenticatedRequest } from '../../../lib/auth'

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const userId = req.getUserId?.() || req.user?.userId
    if (!userId) {
      return res.status(401).json({ message: 'User ID not found' })
    }

    const { courseId } = req.query

    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' })
    }

    const courseIdNum = parseInt(courseId as string)
    if (isNaN(courseIdNum)) {
      return res.status(400).json({ message: 'Invalid course ID format' })
    }

    // Check if user is enrolled in the course
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: userId,
        courseId: courseIdNum
      },
      include: {
        course: {
          select: {
            id: true,
            title: true
          }
        }
      }
    })

    return res.status(200).json({
      isEnrolled: !!enrollment,
      courseId: courseIdNum,
      userId: userId,
      enrollmentId: enrollment?.id || null,
      courseName: enrollment?.course?.title || null,
      progress: enrollment?.progress || 0,
      status: enrollment?.status || null
    })

  } catch (error) {
    console.error('Error checking enrollment:', error)
    
    // Return a more specific error message
    if (error instanceof Error) {
      return res.status(500).json({ 
        message: 'Database connection error', 
        error: error.message,
        details: 'Please check if database is accessible',
        isEnrolled: false
      })
    }
    
    return res.status(500).json({ 
      message: 'Internal server error',
      isEnrolled: false
    })
  }
}

export default withAuth(handler)


