// src/pages/api/courses/index.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'
import { loggers } from '../../../lib/logger'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const startTime = Date.now();
  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'Unknown';
  
  // Log API request
  loggers.api.request(req.method || 'UNKNOWN', '/api/courses', undefined, ip);

  try {
    // Ensure database connection
    const prisma = await getPrismaClient();
    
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
      
      loggers.api.response('GET', '/api/courses', 200, Date.now() - startTime);
      res.status(200).json(courses)
    } else if (req.method === 'POST') {
      // Create new course (for admin)
      const { title, description, level, duration } = req.body
      
      if (!title || !description) {
        loggers.api.response('POST', '/api/courses', 400, Date.now() - startTime);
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
      
      loggers.api.response('POST', '/api/courses', 201, Date.now() - startTime);
      res.status(201).json(newCourse)
    } else {
      loggers.api.response(req.method || 'UNKNOWN', '/api/courses', 405, Date.now() - startTime);
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    loggers.api.error(req.method || 'UNKNOWN', '/api/courses', error);
    loggers.api.response(req.method || 'UNKNOWN', '/api/courses', 500, Date.now() - startTime);
    if (error instanceof Error) {
      res.status(500).json({ message: error.message })
    } else {
      res.status(500).json({ message: 'Internal server error' })
    }
  }
}

