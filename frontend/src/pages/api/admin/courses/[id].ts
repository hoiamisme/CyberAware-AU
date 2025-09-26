// src/pages/api/admin/courses/[id].ts - Update & Delete Course API
import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../../lib/prisma'
import { withAuth } from '../../../../lib/auth'

// Prisma client initialized via getPrismaClient

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  // Security headers
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  
  const { id } = req.query
  const courseId = parseInt(id as string)

  if (isNaN(courseId)) {
    return res.status(400).json({ error: 'ID kursus tidak valid' })
  }

  // Check if user is admin
  const user = (req as any).user
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin only.' })
  }

  let prisma;
  if (req.method === 'GET') {
    return getCourse(req, res, courseId)
  } else if (req.method === 'PUT') {
    return updateCourse(req, res, courseId)
  } else if (req.method === 'DELETE') {
    return deleteCourse(req, res, courseId)
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    return res.status(405).json({ error: 'Method not allowed' })
  }
}

export default withAuth(handler)

// Verify admin authentication
async function verifyAdmin(req: NextApiRequest): Promise<{ userId: number } | null> {
  // This function is now deprecated, use withAuth middleware instead
  const user = (req as any).user
  return user ? { userId: user.id } : null
}

// GET /api/admin/courses/[id] - Get single course with details
async function getCourse(req: NextApiRequest, res: NextApiResponse, courseId: number) {
  try {
    console.log(`🔍 Fetching course with ID: ${courseId}`)

    const prisma = await getPrismaClient();
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        chapters: {
          orderBy: { order: 'asc' }
        },
        quizzes: {
          include: {
            options: true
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

    console.log(`📚 Course found:`, course ? `${course.title} (ID: ${course.id})` : 'Not found')

    if (!course) {
      return res.status(404).json({ error: 'Kursus tidak ditemukan' })
    }

    res.status(200).json(course)
  } catch (error) {
    console.error('Error fetching course:', error)
    res.status(500).json({ error: 'Gagal memuat kursus' })
  }
}

// PUT /api/admin/courses/[id] - Update course
async function updateCourse(req: NextApiRequest, res: NextApiResponse, courseId: number) {
  try {
    console.log(`✏️ Updating course with ID: ${courseId}`)
    console.log('Request body:', req.body)

    const prisma = await getPrismaClient();
    // Check if course exists
    const existingCourse = await prisma.course.findUnique({
      where: { id: courseId }
    })

    if (!existingCourse) {
      console.log(`❌ Course not found with ID: ${courseId}`)
      return res.status(404).json({ error: 'Kursus tidak ditemukan' })
    }

    const { title, description, level, duration } = req.body
    console.log('Parsed fields:', { title, description, level, duration })

    // Validation
    if (!title || !description || !level || !duration) {
      console.log('❌ Validation failed: Missing required fields')
      return res.status(400).json({ 
        error: 'Semua field wajib diisi (title, description, level, duration)' 
      })
    }

    if (title.length < 3) {
      console.log('❌ Validation failed: Title too short')
      return res.status(400).json({ error: 'Judul minimal 3 karakter' })
    }

    if (description.length < 10) {
      console.log('❌ Validation failed: Description too short')
      return res.status(400).json({ error: 'Deskripsi minimal 10 karakter' })
    }

    const validLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Pemula', 'Menengah', 'Lanjutan', 'beginner', 'intermediate', 'advanced', 'expert']
    if (!validLevels.includes(level)) {
      console.log(`❌ Validation failed: Invalid level '${level}'. Valid levels:`, validLevels)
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
      console.log(`❌ Validation failed: Duplicate title '${title}' found in course ID: ${duplicateCourse.id}`)
      return res.status(400).json({ error: 'Kursus dengan judul tersebut sudah ada' })
    }

    console.log('✅ All validations passed, updating course...')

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
        chapters: {
          orderBy: { order: 'asc' }
        },
        quizzes: {
          include: {
            options: true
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

    console.log(`✅ Course updated successfully: ${updatedCourse.title} (ID: ${updatedCourse.id})`)
    res.status(200).json(updatedCourse)
  } catch (error) {
    console.error('❌ Error updating course:', error)
    res.status(500).json({ error: 'Gagal memperbarui kursus' })
  }
}

// DELETE /api/admin/courses/[id] - Delete course
async function deleteCourse(req: NextApiRequest, res: NextApiResponse, courseId: number) {
  try {
    console.log(`🗑️ Deleting course with ID: ${courseId}`)

    const prisma = await getPrismaClient();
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
    await prisma.$transaction(async (tx: any) => {
      // Delete quiz options first
      await tx.quizOption.deleteMany({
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
