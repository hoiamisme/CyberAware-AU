// src/pages/api/admin/chapters.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '../../../lib/auth'
import { getPrismaClient } from '../../../lib/prisma'

export default withAuth(async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  // Check if user is admin
  const user = (req as any).user
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' })
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const { title, content, order, courseId, videoUrl } = req.body

    console.log(`ðŸ“– Creating chapter for course ID: ${courseId}`)

    if (!title || !courseId) {
      return res.status(400).json({ message: 'Title dan courseId harus diisi' })
    }

    // Verify course exists
    const course = await prisma.course.findUnique({
      where: { id: courseId }
    })

    if (!course) {
      return res.status(404).json({ message: 'Course tidak ditemukan' })
    }

    const chapter = await prisma.chapter.create({
      data: {
        title,
        content: content || '',
        order: order || 0,
        courseId,
        videoUrl: videoUrl || null
      }
    })

    console.log(`âœ… Chapter created: ${chapter.title} (ID: ${chapter.id})`)
    res.status(201).json(chapter)

  } catch (error) {
    console.error('Chapter API error:', error)
    res.status(500).json({ 
      message: 'Error menambah chapter',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
})

