// src/pages/api/admin/quizzes/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '../../../../lib/auth'
import { getPrismaClient } from '../../../../lib/prisma'

export default withAuth(async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query
  const quizId = parseInt(id as string)

  if (isNaN(quizId)) {
    return res.status(400).json({ message: 'ID quiz tidak valid' })
  }

  // Check if user is admin
  const user = (req as any).user
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' })
  }

  const prisma = await getPrismaClient()

  if (req.method === 'PUT') {
    try {
      const { question, courseId, options } = req.body

      // Verify quiz exists
      const existingQuiz = await prisma.quiz.findUnique({
        where: { id: quizId },
        include: { options: true }
      })

      if (!existingQuiz) {
        return res.status(404).json({ message: 'Quiz tidak ditemukan' })
      }

      // Verify course exists
      if (courseId) {
        const course = await prisma.course.findUnique({
          where: { id: courseId }
        })

        if (!course) {
          return res.status(404).json({ message: 'Kursus tidak ditemukan' })
        }
      }

      // Validate options if provided
      if (options) {
        if (options.length < 2) {
          return res.status(400).json({ 
            message: 'Minimal harus ada 2 pilihan jawaban' 
          })
        }

        const correctAnswerIndex = options.findIndex((opt: any) => opt.isCorrect)
        if (correctAnswerIndex === -1) {
          return res.status(400).json({ 
            message: 'Harus ada minimal 1 jawaban yang benar' 
          })
        }
      }

      // Delete existing options and create new ones if options provided
      if (options) {
        await prisma.quizOption.deleteMany({
          where: { quizId: quizId }
        })
      }

      // Update the quiz
      const updatedQuiz = await prisma.quiz.update({
        where: { id: quizId },
        data: {
          question: question || existingQuiz.question,
          courseId: courseId || existingQuiz.courseId,
          answer: options ? options.findIndex((opt: any) => opt.isCorrect) : existingQuiz.answer,
          ...(options && {
            options: {
              create: options.map((option: any, index: number) => ({
                text: option.text,
                order: index
              }))
            }
          })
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
        id: updatedQuiz.id,
        question: updatedQuiz.question,
        courseId: updatedQuiz.courseId,
        course: updatedQuiz.course,
        options: updatedQuiz.options.map((option: any, index: number) => ({
          id: option.id,
          text: option.text,
          isCorrect: index === updatedQuiz.answer
        }))
      }

      res.status(200).json({ 
        message: 'Quiz berhasil diperbarui',
        quiz: convertedQuiz
      })
    } catch (error) {
      console.error('Error updating quiz:', error)
      res.status(500).json({ message: 'Gagal memperbarui quiz' })
    }
  } else if (req.method === 'DELETE') {
    try {
      // Verify quiz exists
      const existingQuiz = await prisma.quiz.findUnique({
        where: { id: quizId },
        include: {
          course: {
            select: {
              id: true,
              title: true
            }
          }
        }
      })

      if (!existingQuiz) {
        return res.status(404).json({ message: 'Quiz tidak ditemukan' })
      }

      // Delete quiz options first (cascade should handle this, but being explicit)
      await prisma.quizOption.deleteMany({
        where: { quizId: quizId }
      })

      // Delete the quiz
      await prisma.quiz.delete({
        where: { id: quizId }
      })

      res.status(200).json({ 
        message: 'Quiz berhasil dihapus',
        deletedQuiz: {
          id: existingQuiz.id,
          question: existingQuiz.question,
          course: existingQuiz.course
        }
      })
    } catch (error) {
      console.error('Error deleting quiz:', error)
      res.status(500).json({ message: 'Gagal menghapus quiz' })
    }
  } else {
    res.setHeader('Allow', ['PUT', 'DELETE'])
    return res.status(405).json({ message: 'Method not allowed' })
  }
})
