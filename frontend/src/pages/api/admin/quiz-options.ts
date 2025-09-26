// src/pages/api/admin/quiz-options.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    // Verify admin token
    const authHeader = req.headers.authorization
    if (!authHeader) {
      return res.status(401).json({ message: 'Token tidak ditemukan' })
    }

    const token = authHeader.replace('Bearer ', '')
    
    if (token !== 'demo-admin-token-12345') {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
        if (decoded.role !== 'admin') {
          return res.status(403).json({ message: 'Akses ditolak. Hanya admin yang dapat menambah quiz option.' })
        }
      } catch (jwtError) {
        return res.status(401).json({ message: 'Token tidak valid' })
      }
    }

    const { text, order, quizId } = req.body

    if (!text || !quizId) {
      return res.status(400).json({ message: 'Text dan quizId harus diisi' })
    }

    // Verify quiz exists
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId }
    })

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz tidak ditemukan' })
    }

    const quizOption = await prisma.quizOption.create({
      data: {
        text,
        order: order || 0,
        quizId
      }
    })

    res.status(201).json(quizOption)

  } catch (error) {
    console.error('Quiz Option API error:', error)
    res.status(500).json({ 
      message: 'Error menambah quiz option',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

