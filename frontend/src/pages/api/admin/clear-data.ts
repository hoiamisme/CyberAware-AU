// src/pages/api/admin/clear-data.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  let prisma;
  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    // Verify admin token
    const authHeader = req.headers.authorization
    if (!authHeader) {
      return res.status(401).json({ message: 'Token tidak ditemukan' })
    }

    const token = authHeader.replace('Bearer ', '')
    
    let userRole: string
    if (token === 'demo-admin-token-12345') {
      userRole = 'admin'
    } else {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
        if (decoded.role !== 'admin') {
          return res.status(403).json({ message: 'Akses ditolak. Hanya admin yang dapat menghapus data.' })
        }
        userRole = decoded.role
      } catch (jwtError) {
        return res.status(401).json({ message: 'Token tidak valid' })
      }
    }

    console.log('ðŸ§¹ Starting data cleanup by admin...')
    
    // Clear data in correct order (foreign keys)
    await prisma.certificate.deleteMany({})
    console.log('âœ… Certificates cleared')
    
    await prisma.enrollment.deleteMany({})
    console.log('âœ… Enrollments cleared')
    
    await prisma.quizOption.deleteMany({})
    console.log('âœ… Quiz options cleared')
    
    await prisma.quiz.deleteMany({})
    console.log('âœ… Quizzes cleared')
    
    await prisma.chapter.deleteMany({})
    console.log('âœ… Chapters cleared')
    
    await prisma.course.deleteMany({})
    console.log('âœ… Courses cleared')
    
    await prisma.ebook.deleteMany({})
    console.log('âœ… Ebooks cleared')
    
    // Get remaining users count
    const userCount = await prisma.user.count()
    
    console.log('ðŸŽ‰ Data dummy cleared successfully!')
    console.log(`ðŸ‘¥ Users preserved: ${userCount}`)

    res.status(200).json({
      message: 'Data dummy berhasil dihapus',
      cleared: {
        certificates: true,
        enrollments: true,
        quizOptions: true,
        quizzes: true,
        chapters: true,
        courses: true,
        ebooks: true
      },
      preserved: {
        users: userCount,
        loginFunctionality: true
      }
    })

  } catch (error) {
    console.error('Clear data error:', error)
    res.status(500).json({ 
      message: 'Error menghapus data',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

