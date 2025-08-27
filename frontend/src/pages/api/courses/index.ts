// src/pages/api/courses/index.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method === 'GET') {
      // Return all courses
      const courses = await prisma.course.findMany({
        include: {
          chapters: {
            orderBy: { order: 'asc' }
          },
          quizzes: {
            include: {
              options: {
                orderBy: { order: 'asc' }
              }
            }
          },
          _count: {
            select: {
              enrollments: true,
              chapters: true,
              quizzes: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
      
      res.status(200).json(courses)
    } else if (req.method === 'POST') {
      // Create new course (for admin)
      const { title, description, level, duration } = req.body
      
      if (!title || !description) {
        return res.status(400).json({ message: 'Title dan description harus diisi' })
      }
      
      const newCourse = await prisma.course.create({
        data: {
          title,
          description,
          level: level || 'Pemula',
          duration: duration || '2 jam'
        },
        include: {
          chapters: true,
          quizzes: true,
          _count: {
            select: {
              enrollments: true,
              chapters: true,
              quizzes: true
            }
          }
        }
      })
      
      res.status(201).json(newCourse)
    } else {
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('Courses API error:', error)
    if (error instanceof Error) {
      res.status(500).json({ message: error.message })
    } else {
      res.status(500).json({ message: 'Internal server error' })
    }
  } finally {
    // Ensure Prisma connection is closed properly
    await prisma.$disconnect()
  }
}
