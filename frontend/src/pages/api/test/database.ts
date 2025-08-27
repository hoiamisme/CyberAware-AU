// src/pages/api/test/database.ts - Test Database Connection
import type { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method tidak diizinkan' })
  }

  try {
    // Test database connection
    const userCount = await prisma.user.count()
    const courseCount = await prisma.course.count()
    
    // Get first user as sample
    const sampleUser = await prisma.user.findFirst({
      select: {
        id: true,
        name: true,
        email: true,
        rank: true,
        unit: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    })

    res.status(200).json({
      success: true,
      message: 'Database connection successful',
      data: {
        userCount,
        courseCount,
        sampleUser,
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Database test error:', error)
    res.status(500).json({ 
      error: 'Database connection failed: ' + (error as Error).message 
    })
  } finally {
    await prisma.$disconnect()
  }
}
