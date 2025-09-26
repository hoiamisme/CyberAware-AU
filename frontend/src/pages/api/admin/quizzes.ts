// src/pages/api/admin/quizzes.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '../../../lib/auth'
import { getPrismaClient } from '../../../lib/prisma'

export default withAuth(async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check if user is admin
  const user = (req as any).user
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' })
  }

  if (req.method === 'GET') {
    try {
      const prisma = await getPrismaClient();
      const quizzes = await prisma.quiz.findMany({
        include: {
          course: {
            select: {
              id: true,
              title: true
            }
          },
          options: {
            orderBy: {
              order: 'asc'
            }
          }
        },
        orderBy: [
          { courseId: 'asc' },
          { id: 'asc' }
        ]
      })

      // Convert database structure to frontend structure
      const convertedQuizzes = quizzes.map((quiz: any) => ({
        id: quiz.id,
        question: quiz.question,
        courseId: quiz.courseId,
        course: quiz.course,
        options: quiz.options.map((option: any, index: number) => ({
          id: option.id,
          text: option.text,
          isCorrect: index === quiz.answer // Convert answer index to isCorrect boolean
        }))
      }))

      res.status(200).json(convertedQuizzes)
    } catch (error) {
      console.error('Error fetching quizzes:', error)
      res.status(500).json({ message: 'Gagal mengambil data quiz' })
    }
  } else if (req.method === 'POST') {
    try {
      const { question, courseId, options } = req.body

      if (!question || !courseId || !options || options.length < 2) {
        return res.status(400).json({ 
          message: 'Pertanyaan, course, dan minimal 2 pilihan jawaban harus diisi' 
        })
      }

      // Verify course exists
      const prisma = await getPrismaClient();
      const course = await prisma.course.findUnique({
        where: { id: courseId }
      })

      if (!course) {
        return res.status(404).json({ message: 'Kursus tidak ditemukan' })
      }

      // Check if there's at least one correct answer
      const correctAnswerIndex = options.findIndex((opt: any) => opt.isCorrect)
      if (correctAnswerIndex === -1) {
        return res.status(400).json({ 
          message: 'Harus ada minimal 1 jawaban yang benar' 
        })
      }

      // Create quiz with options using database structure
      const quiz = await prisma.quiz.create({
        data: {
          question,
          courseId,
          answer: correctAnswerIndex, // Store index of correct answer
          options: {
            create: options.map((option: any, index: number) => ({
              text: option.text,
              order: index // Store order for proper sequencing
            }))
          }
        },
        include: {
          course: {
            select: {
              id: true,
              title: true
            }
          },
          options: {
            orderBy: {
              order: 'asc'
            }
          }
        }
      })

      // Convert to frontend structure
      const convertedQuiz = {
        id: quiz.id,
        question: quiz.question,
        courseId: quiz.courseId,
        course: quiz.course,
        options: quiz.options.map((option: any, index: number) => ({
          id: option.id,
          text: option.text,
          isCorrect: index === quiz.answer
        }))
      }

      res.status(201).json({ 
        message: 'Quiz berhasil dibuat',
        quiz: convertedQuiz
      })
    } catch (error) {
      console.error('Error creating quiz:', error)
      res.status(500).json({ message: 'Gagal membuat quiz' })
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).json({ message: 'Method not allowed' })
  }
})

