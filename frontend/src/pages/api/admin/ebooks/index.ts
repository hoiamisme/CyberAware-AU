// src/pages/api/admin/ebooks/index.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../../lib/prisma'
import jwt from 'jsonwebtoken'



export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Security headers
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  
  try {
    if (req.method === 'GET') {
      // Verify admin authentication
      const token = req.headers.authorization?.replace('Bearer ', '')
      
      console.log('Token received:', token ? 'Yes' : 'No')
      
      if (!token) {
        return res.status(401).json({ error: 'Token tidak ditemukan' })
      }

      let decoded: any

      // Handle demo tokens
      if (token === 'demo-admin-token-12345') {
        decoded = { userId: 1, role: 'admin' }
      } else {
        try {
          decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
        } catch (error) {
          return res.status(401).json({ error: 'Token tidak valid' })
        }
      }

      console.log('Token decoded:', decoded)
      
      const prisma = await getPrismaClient();
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, role: true, name: true }
      })

      console.log('User found:', user)

      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Akses ditolak - Hanya admin' })
      }

      console.log('Fetching ebooks...')
      
      // Get all ebooks (including drafts) for admin
      const ebooks = await prisma.ebook.findMany({
        include: {
          uploader: {
            select: {
              name: true,
              rank: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
      
      console.log('Ebooks found:', ebooks.length)
      
      res.status(200).json(ebooks)
    } else {
      res.setHeader('Allow', ['GET'])
      res.status(405).json({ error: 'Method not allowed' })
    }
  } catch (error) {
    console.error('Admin EBooks API error:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    })
    res.status(500).json({ 
      error: 'Gagal memuat data e-book',
      details: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}


