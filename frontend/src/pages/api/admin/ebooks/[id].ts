// src/pages/api/admin/ebooks/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../../lib/prisma'
import fs from 'fs'
import path from 'path'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query

  try {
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
