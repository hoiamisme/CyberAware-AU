import type { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { withAuth, AuthenticatedRequest } from '../../../lib/auth';



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return withAuth(updateProgress)(req, res);
}

async function updateProgress(req: AuthenticatedRequest, res: NextApiResponse) {
  let prisma;
  try {
    const userId = req.user!.userId;
    const { courseId, chapterId, progress } = req.body;

    if (!courseId || progress === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // First, check if enrollment exists
    prisma = await getPrismaClient();
    let enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: userId,
        courseId: parseInt(courseId)
      }
    });

    // If no enrollment exists, create one
    if (!enrollment) {
      enrollment = await prisma.enrollment.create({
        data: {
          userId: userId,
          courseId: parseInt(courseId),
          progress: 0,
          enrolledAt: new Date()
        }
      });
    }

    // Update enrollment progress (simple approach)
    const updatedEnrollment = await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: {
        progress: Math.max(enrollment.progress, progress)
      }
    });

    return res.status(200).json({ 
      success: true,
      progress: updatedEnrollment.progress,
      message: 'Progress updated successfully'
    });

  } catch (error) {
    console.error('Error updating progress:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (prisma) { await prisma.$disconnect(); }
  }
}


