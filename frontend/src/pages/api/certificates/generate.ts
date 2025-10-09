import type { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { withAuth, AuthenticatedRequest } from '../../../lib/auth';



async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let prisma;
  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    // User is already authenticated by middleware
    const userId = req.getUserId?.();
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID not found' });
    }

    const { courseId, score, totalQuestions } = req.body;

    if (!courseId || score === undefined || totalQuestions === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if score meets passing requirement (80%)
    const passingScore = Math.ceil(totalQuestions * 0.8);
    if (score < passingScore) {
      return res.status(400).json({ 
        error: `Passing score required for certificate. Minimum: ${passingScore}/${totalQuestions} (80%)`,
        minimumScore: passingScore,
        yourScore: score
      });
    }

    // Check if user is enrolled in the course
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: userId,
        courseId: parseInt(courseId)
      },
      include: {
        course: true
      }
    });

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    // Check if certificate already exists
    const existingCertificate = await prisma.certificate.findFirst({
      where: {
        userId: userId,
        courseId: parseInt(courseId)
      }
    });

    if (existingCertificate) {
      return res.status(200).json({ 
        success: true,
        certificate: existingCertificate,
        message: 'Certificate already exists'
      });
    }

    // Create new certificate
    const certificate = await prisma.certificate.create({
      data: {
        userId: userId,
        courseId: parseInt(courseId),
        issuedAt: new Date()
      },
      include: {
        course: true,
        user: true
      }
    });

    // Update enrollment to completed status
    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: {
        progress: 100,
        status: 'completed'
      }
    });

    return res.status(201).json({ 
      success: true,
      certificate: certificate,
      message: 'Certificate generated successfully'
    });

  } catch (error) {
    console.error('Error generating certificate:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (prisma) { await prisma.$disconnect(); }
  }
}

export default withAuth(handler);




