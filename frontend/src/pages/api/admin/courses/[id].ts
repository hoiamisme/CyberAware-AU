// src/pages/api/admin/courses/[id].ts - Update & Delete Course API
import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Security headers
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  
  const { id } = req.query
  const courseId = parseInt(id as string)

  if (isNaN(courseId)) {
    return res.status(400).json({ error: 'ID kursus tidak valid' })
  }

  if (req.method === 'PUT') {
    return updateCourse(req, res, courseId)
  } else if (req.method === 'DELETE') {
    return deleteCourse(req, res, courseId)
  } else {
    res.setHeader('Allow', ['PUT', 'DELETE'])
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

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
    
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

// PUT /api/admin/courses/[id] - Update course
async function updateCourse(req: NextApiRequest, res: NextApiResponse, courseId: number) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    // Check if course exists
    const existingCourse = await prisma.course.findUnique({
      where: { id: courseId }
    })

    if (!existingCourse) {
      return res.status(404).json({ error: 'Kursus tidak ditemukan' })
    }

    const { title, description, level, duration } = req.body

    // Validation
    if (!title || !description || !level || !duration) {
      return res.status(400).json({ 
        error: 'Semua field wajib diisi (title, description, level, duration)' 
      })
    }

    if (title.length < 3) {
      return res.status(400).json({ error: 'Judul minimal 3 karakter' })
    }

    if (description.length < 10) {
      return res.status(400).json({ error: 'Deskripsi minimal 10 karakter' })
    }

    const validLevels = ['Pemula', 'Menengah', 'Lanjutan', 'Expert']
    if (!validLevels.includes(level)) {
      return res.status(400).json({ error: 'Level tidak valid' })
    }

    // Check for duplicate title (exclude current course)
    const duplicateCourse = await prisma.course.findFirst({
      where: {
        title: title.trim(),
        NOT: {
          id: courseId
        }
      }
    })

    if (duplicateCourse) {
      return res.status(400).json({ error: 'Kursus dengan judul tersebut sudah ada' })
    }

    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: {
        title: title.trim(),
        description: description.trim(),
        level,
        duration: duration.trim(),
        updatedAt: new Date()
      },
      include: {
        _count: {
          select: {
            chapters: true,
            quizzes: true,
            enrollments: true,
            certificates: true
          }
        }
      }
    })

    console.log(`✅ Course updated: ${updatedCourse.title} (ID: ${updatedCourse.id})`)
    res.status(200).json(updatedCourse)
  } catch (error) {
    console.error('Error updating course:', error)
    res.status(500).json({ error: 'Gagal memperbarui kursus' })
  }
}

// DELETE /api/admin/courses/[id] - Delete course
async function deleteCourse(req: NextApiRequest, res: NextApiResponse, courseId: number) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    // Check if course exists
    const existingCourse = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        _count: {
          select: {
            chapters: true,
            quizzes: true,
            enrollments: true,
            certificates: true
          }
        }
      }
    })

    if (!existingCourse) {
      return res.status(404).json({ error: 'Kursus tidak ditemukan' })
    }

    // Check if course has enrollments
    if (existingCourse._count.enrollments > 0) {
      return res.status(400).json({ 
        error: `Tidak dapat menghapus kursus yang sudah memiliki ${existingCourse._count.enrollments} peserta. Hapus pendaftaran terlebih dahulu.` 
      })
    }

    // Delete in proper order to avoid foreign key constraints
    await prisma.$transaction(async (tx) => {
      // Delete quiz questions first
      await tx.quizQuestion.deleteMany({
        where: {
          quiz: {
            courseId: courseId
          }
        }
      })

      // Delete quizzes
      await tx.quiz.deleteMany({
        where: { courseId: courseId }
      })

      // Delete chapters
      await tx.chapter.deleteMany({
        where: { courseId: courseId }
      })

      // Delete certificates
      await tx.certificate.deleteMany({
        where: { courseId: courseId }
      })

      // Finally delete the course
      await tx.course.delete({
        where: { id: courseId }
      })
    })

    console.log(`🗑️ Course deleted: ${existingCourse.title} (ID: ${courseId})`)
    res.status(200).json({ 
      message: 'Kursus berhasil dihapus',
      deletedCourse: {
        id: existingCourse.id,
        title: existingCourse.title
      }
    })
  } catch (error) {
    console.error('Error deleting course:', error)
    res.status(500).json({ error: 'Gagal menghapus kursus' })
  }
}
