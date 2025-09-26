// src/pages/api/admin/ebooks/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../../lib/prisma'
import fs from 'fs'
import path from 'path'
import jwt from 'jsonwebtoken'

// Prisma client initialized via getPrismaClient

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query

  try {
    // Verify authentication
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const JWT_SECRET = process.env.JWT_SECRET || 'cyberaware-secret-key-2025';
    let decoded: any;
    
    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, role: 'admin' };
    } else {
      try {
        decoded = jwt.verify(token, JWT_SECRET);
      } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
      }
    }

    // Check if user is admin
    const prisma = await getPrismaClient();
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    if (req.method === 'PUT') {
      // Update ebook (toggle publish status)
      const { isPublished } = req.body
      
      const ebook = await prisma.ebook.update({
        where: { id: parseInt(id as string) },
        data: { isPublished },
        include: {
          uploader: {
            select: {
              name: true,
              rank: true
            }
          }
        }
      })

      res.status(200).json(ebook)
    } else if (req.method === 'DELETE') {
      // Delete ebook and file
      const ebook = await prisma.ebook.findUnique({
        where: { id: parseInt(id as string) }
      })

      if (!ebook) {
        return res.status(404).json({ message: 'E-book tidak ditemukan' })
      }

      // Delete file from filesystem
      const filePath = path.join(process.cwd(), 'public', 'uploads', 'ebooks', ebook.fileName)
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }

      // Delete from database
      await prisma.ebook.delete({
        where: { id: parseInt(id as string) }
      })

      res.status(200).json({ message: 'E-book berhasil dihapus' })
    } else {
      res.setHeader('Allow', ['PUT', 'DELETE'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
    }
  } catch (error) {
    console.error('Admin ebook API error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}
