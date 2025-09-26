// src/pages/api/admin/courses/index.ts - Admin Courses CRUD API
import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../../lib/prisma'
import jwt from 'jsonwebtoken'
import { applySecurityHeaders } from '../../../../lib/security'



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  // Apply security headers
  applySecurityHeaders(res)
  
  if (req.method === 'GET') {
    return getCourses(req, res)
  } else if (req.method === 'POST') {
    return createCourse(req, res)
  } else if (req.method === 'PUT') {
    return updateCourse(req, res)
  } else if (req.method === 'DELETE') {
    return deleteCourse(req, res)
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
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

    let decoded: any

    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, role: 'admin' }
    } else {
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
      } catch (error) {
        return null
      }
    }
    
    const prisma = await getPrismaClient();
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

// GET /api/admin/courses - Get all courses with stats
async function getCourses(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    const prisma = await getPrismaClient();
    const courses = await prisma.course.findMany({
      include: {
        chapters: {
          select: {
            id: true,
            title: true,
            order: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        quizzes: {
          select: {
            id: true,
            question: true
          }
        },
        _count: {
          select: {
            chapters: true,
            quizzes: true,
            enrollments: true,
            certificates: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    res.status(200).json(courses)
  } catch (error) {
    console.error('Error fetching courses:', error)
    res.status(500).json({ error: 'Gagal memuat data kursus' })
  }
}

// POST /api/admin/courses - Create new course
async function createCourse(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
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

    // Check for duplicate title
    const prisma = await getPrismaClient();
    const existingCourse = await prisma.course.findFirst({
      where: {
        title: title.trim()
      }
    })

    if (existingCourse) {
      return res.status(400).json({ error: 'Kursus dengan judul tersebut sudah ada' })
    }

    const newCourse = await prisma.course.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        level,
        duration: duration.trim()
      },
      include: {
        chapters: {
          select: {
            id: true,
            title: true,
            order: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        quizzes: {
          select: {
            id: true,
            question: true
          }
        },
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

    console.log(`âœ… New course created: ${newCourse.title} (ID: ${newCourse.id})`)
    res.status(201).json(newCourse)
  } catch (error) {
    console.error('Error creating course:', error)
    res.status(500).json({ error: 'Gagal membuat kursus baru' })
  }
}

// PUT /api/admin/courses - Update course
async function updateCourse(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    const { id, title, description, level, duration } = req.body
    
    if (!id) {
      return res.status(400).json({ error: 'Course ID diperlukan' })
    }

    // Validation
    if (title && title.length < 3) {
      return res.status(400).json({ error: 'Judul minimal 3 karakter' })
    }

    if (description && description.length < 10) {
      return res.status(400).json({ error: 'Deskripsi minimal 10 karakter' })
    }

    const validLevels = ['Pemula', 'Menengah', 'Lanjutan', 'Expert']
    if (level && !validLevels.includes(level)) {
      return res.status(400).json({ error: 'Level tidak valid' })
    }

    // Check if course exists
    const prisma = await getPrismaClient();
    const existingCourse = await prisma.course.findUnique({
      where: { id: Number(id) }
    })

    if (!existingCourse) {
      return res.status(404).json({ error: 'Kursus tidak ditemukan' })
    }

    // Check for duplicate title (exclude current course)
    if (title && title.trim() !== existingCourse.title) {
      const duplicateCourse = await prisma.course.findFirst({
        where: {
          title: title.trim(),
          id: {
            not: Number(id)
          }
        }
      })

      if (duplicateCourse) {
        return res.status(400).json({ error: 'Kursus dengan judul tersebut sudah ada' })
      }
    }

    const updatedCourse = await prisma.course.update({
      where: { id: Number(id) },
      data: {
        ...(title && { title: title.trim() }),
        ...(description && { description: description.trim() }),
        ...(level && { level }),
        ...(duration && { duration: duration.trim() })
      },
      include: {
        chapters: {
          select: {
            id: true,
            title: true,
            order: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        quizzes: {
          select: {
            id: true,
            question: true
          }
        },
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

    console.log(`âœ… Course updated: ${updatedCourse.title} (ID: ${updatedCourse.id})`)
    res.status(200).json(updatedCourse)
  } catch (error) {
    console.error('Error updating course:', error)
    res.status(500).json({ error: 'Gagal mengupdate kursus' })
  }
}

// DELETE /api/admin/courses - Delete course
async function deleteCourse(req: NextApiRequest, res: NextApiResponse) {
  try {
    const admin = await verifyAdmin(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' })
    }

    const { id } = req.query
    
    if (!id) {
      return res.status(400).json({ error: 'Course ID diperlukan' })
    }

    // Check if course exists
    const prisma = await getPrismaClient();
    const existingCourse = await prisma.course.findUnique({
      where: { id: Number(id) },
      select: { id: true, title: true }
    })

    if (!existingCourse) {
      return res.status(404).json({ error: 'Kursus tidak ditemukan' })
    }

    // Delete related data in transaction
    await prisma.$transaction(async (tx: any) => {
      // Delete quiz options first
      await tx.quizOption.deleteMany({
        where: {
          quiz: {
            courseId: Number(id)
          }
        }
      })

      // Delete quizzes
      await tx.quiz.deleteMany({
        where: { courseId: Number(id) }
      })

      // Delete chapters
      await tx.chapter.deleteMany({
        where: { courseId: Number(id) }
      })

      // Delete enrollments
      await tx.enrollment.deleteMany({
        where: { courseId: Number(id) }
      })

      // Delete certificates
      await tx.certificate.deleteMany({
        where: { courseId: Number(id) }
      })

      // Finally delete the course
      await tx.course.delete({
        where: { id: Number(id) }
      })
    })

    console.log(`ðŸ—‘ï¸ Course deleted: ${existingCourse.title} (ID: ${existingCourse.id})`)
    res.status(200).json({ 
      message: 'Kursus berhasil dihapus',
      deletedCourse: existingCourse
    })
  } catch (error) {
    console.error('Error deleting course:', error)
    res.status(500).json({ error: 'Gagal menghapus kursus' })
  }
}


