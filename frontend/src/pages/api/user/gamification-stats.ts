import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { extractTokenFromRequest, validateServerTokenDetailed } from '../../../utils/tokenUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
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

    // Get all quiz attempts for the user
    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true
          }
        }
      },
      orderBy: {
        attemptedAt: 'desc'
      }
    });

    // Calculate total stats
    const totalPoints = quizAttempts.reduce((sum, attempt) => sum + ((attempt as any).pointsEarned || 0), 0);
    const totalQuizzes = quizAttempts.length;
    const totalCorrectAnswers = quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0);
    const maxStreak = Math.max(...quizAttempts.map(a => (a as any).correctStreak || 0), 0);
    const averageScore = totalQuizzes > 0 
      ? quizAttempts.reduce((sum, a) => sum + (a.score / a.totalQuestions * 100), 0) / totalQuizzes 
      : 0;

    // Get recent attempts (last 10)
    const recentAttempts = quizAttempts.slice(0, 10).map(attempt => ({
      id: attempt.id,
      courseTitle: attempt.course.title,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      pointsEarned: (attempt as any).pointsEarned || 0,
      correctStreak: (attempt as any).correctStreak || 0,
      attemptedAt: attempt.attemptedAt,
      isPerfectScore: attempt.isPerfectScore
    }));

    return res.status(200).json({
      totalPoints,
      totalQuizzes,
      totalCorrectAnswers,
      maxStreak,
      averageScore: Math.round(averageScore * 10) / 10,
      recentAttempts
    });

  } catch (error) {
    console.error('Get gamification stats error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
