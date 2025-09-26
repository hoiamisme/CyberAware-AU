// src/pages/api/admin/chapters/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '../../../../lib/auth'
import { getPrismaClient } from '../../../../lib/prisma'

export default withAuth(async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query
  const chapterId = parseInt(id as string)

  if (isNaN(chapterId)) {
    return res.status(400).json({ message: 'ID chapter tidak valid' })
  }

  // Check if user is admin
  const user = (req as any).user
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' })
  }

  const prisma = await getPrismaClient()

  if (req.method === 'PUT') {
    try {
      const { title, content, order, videoUrl } = req.body

      // Verify chapter exists
      const existingChapter = await prisma.chapter.findUnique({
        where: { id: chapterId }
      })

      if (!existingChapter) {
        return res.status(404).json({ message: 'Chapter tidak ditemukan' })
      }

      // Update the chapter
      const updatedChapter = await prisma.chapter.update({
        where: { id: chapterId },
        data: {
          title: title || existingChapter.title,
          content: content || existingChapter.content,
          order: order !== undefined ? order : existingChapter.order,
          videoUrl: videoUrl !== undefined ? videoUrl : existingChapter.videoUrl,
        },
        include: {
          course: {
            select: {
              id: true,
              title: true
            }
          }
        }
      })

      res.status(200).json({ 
        message: 'Chapter berhasil diperbarui',
        chapter: updatedChapter
      })
    } catch (error) {
      console.error('Error updating chapter:', error)
      res.status(500).json({ message: 'Gagal memperbarui chapter' })
    }
  } else if (req.method === 'DELETE') {
    try {
      // Verify chapter exists
      const existingChapter = await prisma.chapter.findUnique({
        where: { id: chapterId }
      })

      if (!existingChapter) {
        return res.status(404).json({ message: 'Chapter tidak ditemukan' })
      }

      // Delete the chapter
      await prisma.chapter.delete({
        where: { id: chapterId }
      })

      res.status(200).json({ 
        message: 'Chapter berhasil dihapus',
        deletedChapter: {
          id: existingChapter.id,
          title: existingChapter.title
        }
      })
    } catch (error) {
      console.error('Error deleting chapter:', error)
      res.status(500).json({ message: 'Gagal menghapus chapter' })
    }
  } else {
    res.setHeader('Allow', ['PUT', 'DELETE'])
    return res.status(405).json({ message: 'Method not allowed' })
  }
})
