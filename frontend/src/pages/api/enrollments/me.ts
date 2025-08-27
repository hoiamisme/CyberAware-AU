// src/pages/api/enrollments/me.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    // Get token from header
    const authHeader = req.headers.authorization
    if (!authHeader) {
      return res.status(401).json({ message: 'Token tidak ditemukan' })
    }

    const token = authHeader.replace('Bearer ', '')
    
    let userId: number

    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      userId = 1 // Admin user ID
    } else if (token === 'demo-user-token-12345') {
      userId = 2 // Demo user ID
    } else {
      try {
        // Verify real JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
        userId = decoded.userId
      } catch (jwtError) {
        console.error('JWT verification failed:', jwtError)
        return res.status(401).json({ message: 'Token tidak valid' })
      }
    }
    
    // Get user enrollments
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            description: true,
            createdAt: true,
            updatedAt: true
          }
        }
      },
      orderBy: { enrolledAt: 'desc' }
    })

    // Transform data to match frontend expectations
    const transformedEnrollments = enrollments.map(enrollment => ({
      id: enrollment.id,
      courseId: enrollment.courseId, // Add courseId field
      status: enrollment.status,
      progressPct: enrollment.progress,
      course: enrollment.course
    }))

    res.status(200).json(transformedEnrollments)
  } catch (error) {
    console.error('Enrollments API error:', error)
    res.status(401).json({ message: 'Token tidak valid' })
  } finally {
    await prisma.$disconnect()
  }
}
