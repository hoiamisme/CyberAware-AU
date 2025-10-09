import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { extractTokenFromRequest, validateServerTokenDetailed } from '../../../utils/tokenUtils';



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const token = extractTokenFromRequest(req);
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    const tokenValidation = validateServerTokenDetailed(token);
    
    if (!tokenValidation.success || !tokenValidation.payload) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const userId = tokenValidation.payload.userId;
    const { courseId } = req.query;
    
    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' });
    }

    const now = new Date();

    // Get the latest quiz attempt for this user and course
    const latestAttempt = await prisma.quizAttempt.findFirst({
      where: {
        userId: userId,
        courseId: parseInt(courseId as string)
      },
      orderBy: {
        attemptedAt: 'desc'
      }
    });

    if (!latestAttempt) {
      return res.status(200).json({
        canAttemptQuiz: true,
        cooldownRemaining: 0,
        lastAttemptScore: null,
        hasEverAttempted: false
      });
    }

    // If passing score (80%+) was achieved, user can always retake
    if (latestAttempt.isPerfectScore) {
      return res.status(200).json({
        canAttemptQuiz: true,
        cooldownRemaining: 0,
        lastAttemptScore: latestAttempt.score,
        totalQuestions: latestAttempt.totalQuestions,
        hasEverAttempted: true,
        isPerfectScore: true
      });
    }

    // Check if cooldown is still active
    if (latestAttempt.cooldownUntil && latestAttempt.cooldownUntil > now) {
      const cooldownRemaining = Math.ceil((latestAttempt.cooldownUntil.getTime() - now.getTime()) / 1000);
      
      return res.status(200).json({
        canAttemptQuiz: false,
        cooldownRemaining: cooldownRemaining,
        lastAttemptScore: latestAttempt.score,
        totalQuestions: latestAttempt.totalQuestions,
        hasEverAttempted: true,
        isPerfectScore: false,
        cooldownUntil: latestAttempt.cooldownUntil
      });
    }

    // Cooldown has expired, user can attempt again
    return res.status(200).json({
      canAttemptQuiz: true,
      cooldownRemaining: 0,
      lastAttemptScore: latestAttempt.score,
      totalQuestions: latestAttempt.totalQuestions,
      hasEverAttempted: true,
      isPerfectScore: false
    });

  } catch (error) {
    console.error('Check quiz status error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}


