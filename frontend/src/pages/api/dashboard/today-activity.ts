// src/pages/api/dashboard/today-activity.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number }

    // Get today's date at start and end
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Count unique courses accessed today (via study sessions)
    const todayStudySessions = await prisma.studySession.findMany({
      where: {
        userId: decoded.userId,
        startTime: {
          gte: today,
          lt: tomorrow
        }
      },
      select: {
        courseId: true
      }
    })

    const uniqueCourseIds = new Set(todayStudySessions.map(session => session.courseId))
    const todayCoursesAccessed = uniqueCourseIds.size

    // Count materials accessed today (via study sessions)
    const todayMaterialsAccessed = todayStudySessions.length

    return res.status(200).json({
      todayCoursesAccessed,
      todayMaterialsAccessed
    })

  } catch (error) {
    console.error('Error fetching today activity:', error)
    return res.status(500).json({ error: 'Internal server error' })
  } finally {
    await prisma.$disconnect()
  }
}
