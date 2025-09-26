// src/pages/api/enrollments/[id]/progress.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query

  if (req.method !== 'PUT') {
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
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
    const userId = decoded.userId

    const { progress, status } = req.body

    // Validate progress
    if (typeof progress !== 'number' || progress < 0 || progress > 100) {
      return res.status(400).json({ message: 'Progress harus berupa angka 0-100' })
    }

    // Find enrollment
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        id: parseInt(id as string),
        userId: userId
      }
    })

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment tidak ditemukan' })
    }

    // Update progress
    const updatedEnrollment = await prisma.enrollment.update({
      where: { id: parseInt(id as string) },
      data: {
        progress: progress,
        status: status || (progress === 100 ? 'completed' : 'in_progress')
      },
      include: {
        course: {
          include: {
            chapters: true,
            quizzes: true
          }
        }
      }
    })

    // If course completed, create certificate
    if (progress === 100 && status === 'completed') {
      const existingCertificate = await prisma.certificate.findFirst({
        where: {
          userId: userId,
          courseId: enrollment.courseId
        }
      })

      if (!existingCertificate) {
        await prisma.certificate.create({
          data: {
            userId: userId,
            courseId: enrollment.courseId
          }
        })
      }
    }

    res.status(200).json({
      message: 'Progress berhasil diupdate',
      enrollment: updatedEnrollment
    })

  } catch (error) {
    console.error('Progress update error:', error)
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: 'Token tidak valid' })
    } else {
      res.status(500).json({ message: 'Internal server error' })
    }
  }
}
