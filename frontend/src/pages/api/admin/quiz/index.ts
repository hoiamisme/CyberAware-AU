// src/pages/api/admin/quiz/index.ts - Admin Quiz CRUD API
import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../../lib/prisma'
import jwt from 'jsonwebtoken'
import { applySecurityHeaders } from '../../../../lib/security'

// Prisma client initialized via getPrismaClient

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  // Apply security headers
  applySecurityHeaders(res)
  
  if (req.method === 'GET') {
    return getQuizzes(req, res)
  } else if (req.method === 'POST') {
    return createQuiz(req, res)
  } else if (req.method === 'PUT') {
    return updateQuiz(req, res)
  } else if (req.method === 'DELETE') {
    return deleteQuiz(req, res)
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
    return res.status(405).json({ error: 'Method not allowed' })
  }
}

// Verify admin authentication
async function verifyAdmin(req: NextApiRequest): Promise<{ userId: number } | null> {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    
    if (!token) {
      return null
    }

    let decoded: any

    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, role: 'admin' }
    } else {
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
      } catch (error) {
        return null
      }
    }
    
    const prisma = await getPrismaClient();
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true }
    })

    if (!user || user.role !== 'admin') {
      return null
    }

    return { userId: user.id }
  } catch (error) {
    return null
  }
}

// GET /api/admin/quiz - Get all quizzes with stats
async function getQuizzes(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    const prisma = await getPrismaClient();
    const quizzes = await prisma.quiz.findMany({
      include: {
        course: {
          select: {
            id: true,
            title: true,
            level: true
          }
        },
        options: {
          select: {
            id: true,
            text: true,
            order: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        _count: {
          select: {
            options: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    res.status(200).json(quizzes)
  } catch (error) {
    console.error('Error fetching quizzes:', error)
    res.status(500).json({ error: 'Gagal memuat data quiz' })
  }
}

// POST /api/admin/quiz - Create new quiz
async function createQuiz(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    const { courseId, question, options, correctAnswerIndex } = req.body

    // Validation
    if (!courseId || !question || !options || !Array.isArray(options) || correctAnswerIndex === undefined) {
      return res.status(400).json({ 
        error: 'Semua field wajib diisi (courseId, question, options, correctAnswerIndex)' 
      })
    }

    if (question.length < 10) {
      return res.status(400).json({ error: 'Pertanyaan minimal 10 karakter' })
    }

    if (options.length < 2) {
      return res.status(400).json({ error: 'Minimal 2 pilihan jawaban' })
    }

    if (correctAnswerIndex < 0 || correctAnswerIndex >= options.length) {
      return res.status(400).json({ error: 'Index jawaban benar tidak valid' })
    }

    // Check if course exists
    const prisma = await getPrismaClient();
    const course = await prisma.course.findUnique({
      where: { id: Number(courseId) }
    })

    if (!course) {
      return res.status(404).json({ error: 'Kursus tidak ditemukan' })
    }

    const newQuiz = await prisma.quiz.create({
      data: {
        courseId: Number(courseId),
        question: question.trim(),
        answer: Number(correctAnswerIndex),
        options: {
          create: options.map((opt: any, index: number) => ({
            text: opt.text.trim(),
            order: index
          }))
        }
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            level: true
          }
        },
        options: {
          select: {
            id: true,
            text: true,
            order: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        _count: {
          select: {
            options: true
          }
        }
      }
    })

    console.log(`âœ… New quiz created for course: ${course.title} (Quiz ID: ${newQuiz.id})`)
    res.status(201).json(newQuiz)
  } catch (error) {
    console.error('Error creating quiz:', error)
    res.status(500).json({ error: 'Gagal membuat quiz baru' })
  }
}

// PUT /api/admin/quiz - Update quiz
async function updateQuiz(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    const { id, question, options, correctAnswerIndex } = req.body
    
    if (!id) {
      return res.status(400).json({ error: 'Quiz ID diperlukan' })
    }

    // Check if quiz exists
    const prisma = await getPrismaClient();
    const existingQuiz = await prisma.quiz.findUnique({
      where: { id: Number(id) },
      include: { options: true }
    })

    if (!existingQuiz) {
      return res.status(404).json({ error: 'Quiz tidak ditemukan' })
    }

    // Validation
    if (question && question.length < 10) {
      return res.status(400).json({ error: 'Pertanyaan minimal 10 karakter' })
    }

    if (options && Array.isArray(options)) {
      if (options.length < 2) {
        return res.status(400).json({ error: 'Minimal 2 pilihan jawaban' })
      }

      if (correctAnswerIndex !== undefined && (correctAnswerIndex < 0 || correctAnswerIndex >= options.length)) {
        return res.status(400).json({ error: 'Index jawaban benar tidak valid' })
      }
    }

    const updatedQuiz = await prisma.$transaction(async (tx: any) => {
      // Update quiz question and answer if provided
      const updateData: any = {}
      if (question) updateData.question = question.trim()
      if (correctAnswerIndex !== undefined) updateData.answer = Number(correctAnswerIndex)
      
      if (Object.keys(updateData).length > 0) {
        await tx.quiz.update({
          where: { id: Number(id) },
          data: updateData
        })
      }

      // Update options if provided
      if (options && Array.isArray(options)) {
        // Delete existing options
        await tx.quizOption.deleteMany({
          where: { quizId: Number(id) }
        })

        // Create new options
        await tx.quizOption.createMany({
          data: options.map((opt: any, index: number) => ({
            quizId: Number(id),
            text: opt.text.trim(),
            order: index
          }))
        })
      }

      // Return updated quiz with relations
      return await tx.quiz.findUnique({
        where: { id: Number(id) },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              level: true
            }
          },
          options: {
            select: {
              id: true,
              text: true,
              order: true
            },
            orderBy: {
              order: 'asc'
            }
          },
          _count: {
            select: {
              options: true
            }
          }
        }
      })
    })

    console.log(`âœ… Quiz updated: ${updatedQuiz.question.substring(0, 50)}... (ID: ${updatedQuiz.id})`)
    res.status(200).json(updatedQuiz)
  } catch (error) {
    console.error('Error updating quiz:', error)
    res.status(500).json({ error: 'Gagal mengupdate quiz' })
  }
}

// DELETE /api/admin/quiz - Delete quiz
async function deleteQuiz(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    const { id } = req.query
    
    if (!id) {
      return res.status(400).json({ error: 'Quiz ID diperlukan' })
    }

    // Check if quiz exists
    const prisma = await getPrismaClient();
    const existingQuiz = await prisma.quiz.findUnique({
      where: { id: Number(id) },
      select: { id: true, question: true }
    })

    if (!existingQuiz) {
      return res.status(404).json({ error: 'Quiz tidak ditemukan' })
    }

    // Delete quiz and related options in transaction
    await prisma.$transaction(async (tx: any) => {
      // Delete quiz options first
      await tx.quizOption.deleteMany({
        where: { quizId: Number(id) }
      })

      // Delete the quiz
      await tx.quiz.delete({
        where: { id: Number(id) }
      })
    })

    console.log(`ðŸ—‘ï¸ Quiz deleted: ${existingQuiz.question.substring(0, 50)}... (ID: ${existingQuiz.id})`)
    res.status(200).json({ 
      message: 'Quiz berhasil dihapus',
      deletedQuiz: existingQuiz
    })
  } catch (error) {
    console.error('Error deleting quiz:', error)
    res.status(500).json({ error: 'Gagal menghapus quiz' })
  }
}

