// src/pages/api/auth/profile.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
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
    
    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        rank: true,
        unit: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan' })
    }

    res.status(200).json(user)
  } catch (error) {
    console.error('Profile error:', error)
    res.status(401).json({ message: 'Token tidak valid' })
  }
}


