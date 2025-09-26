// src/pages/api/courses/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query

  if (req.method === 'GET') {
    try {
      const prisma = await getPrismaClient()
      const course = await prisma.course.findUnique({
        where: { id: parseInt(id as string) },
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
          }
        }
      })

      if (!course) {
        return res.status(404).json({ error: 'Course tidak ditemukan' })
      }

      // Transform data untuk frontend compatibility
      const transformedCourse = {
        ...course,
        lessons: course.chapters.map((chapter: any) => ({
          id: chapter.id,
          title: chapter.title,
          content: chapter.content,
          videoUrl: chapter.videoUrl,
          order: chapter.order
        })),
        quiz: course.quizzes.map((quiz: any) => ({
          id: quiz.id,
          question: quiz.question,
          options: quiz.options.map((opt: any) => ({
            text: opt.text,
            order: opt.order
          })),
          answer: quiz.answer
        }))
      }

      // Remove original chapters and quizzes to avoid duplication
      const { chapters, quizzes, ...courseData } = transformedCourse

      res.status(200).json({
        ...courseData,
        lessons: transformedCourse.lessons,
        quiz: transformedCourse.quiz
      })
    } catch (error) {
      console.error('Database error:', error)
      res.status(500).json({ error: 'Gagal mengambil detail course' })
    }
  } else {
    res.setHeader('Allow', ['GET'])
    res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}
