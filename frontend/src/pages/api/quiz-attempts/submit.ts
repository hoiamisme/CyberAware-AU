import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { extractTokenFromRequest, validateServerTokenDetailed } from '../../../utils/tokenUtils';



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'POST') {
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
    const { courseId, score, totalQuestions } = req.body;
    
    if (!courseId || score === undefined || !totalQuestions) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Passing score is 80% (8 out of 10 questions)
    const passingScore = Math.ceil(totalQuestions * 0.8);
    const isPerfectScore = score >= passingScore;
    const now = new Date();
    
    // If not passing score (below 80%), set cooldown for 10 minutes
    const cooldownUntil = isPerfectScore ? null : new Date(now.getTime() + 10 * 60 * 1000);

    // Record the quiz attempt
    const quizAttempt = await prisma.quizAttempt.create({
      data: {
        userId: userId,
        courseId: parseInt(courseId),
        score: score,
        totalQuestions: totalQuestions,
        isPerfectScore: isPerfectScore,
        cooldownUntil: cooldownUntil
      }
    });

    return res.status(201).json({ 
      message: 'Quiz attempt recorded',
      attemptId: quizAttempt.id,
      isPerfectScore: isPerfectScore,
      cooldownUntil: cooldownUntil,
      nextAttemptIn: cooldownUntil ? Math.ceil((cooldownUntil.getTime() - now.getTime()) / 1000) : 0
    });

  } catch (error) {
    console.error('Submit quiz attempt error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}


