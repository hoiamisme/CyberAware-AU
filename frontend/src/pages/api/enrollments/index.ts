// src/pages/api/enrollments/index.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { prisma } from '../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Get token from header
    const authHeader = req.headers.authorization
    if (!authHeader) {
      return res.status(401).json({ message: 'Token tidak ditemukan' })
    }

    const token = authHeader.replace('Bearer ', '')
    
    // Handle demo tokens
    let userId: number
    if (token === 'demo-admin-token-12345') {
      userId = 1 // Admin user ID
    } else if (token === 'demo-user-token-12345') {
      userId = 2 // Demo user ID
    } else {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
        userId = decoded.userId
      } catch (jwtError) {
        return res.status(401).json({ message: 'Token tidak valid' })
      }
    }

    if (req.method === 'POST') {
      // Enroll user to course
      const { courseId } = req.body

      if (!courseId) {
        return res.status(400).json({ message: 'Course ID harus diisi' })
      }

      // Check if course exists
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
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: 'Token tidak valid' })
    } else if (error instanceof Error) {
      res.status(500).json({ message: error.message })
    } else {
      res.status(500).json({ message: 'Internal server error' })
    }
  } finally {
    // Ensure Prisma connection is closed properly
    await prisma.$disconnect()
  }
}
