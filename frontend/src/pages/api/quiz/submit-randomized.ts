import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { extractTokenFromRequest, validateServerTokenDetailed } from '../../../utils/tokenUtils';
import { validateQuizAnswers, QuestionMapping } from '../../../utils/quizRandomizer';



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
    const { sessionId, answers, gamificationScore, maxStreak } = req.body;
    
    if (!sessionId || !answers) {
      return res.status(400).json({ message: 'Session ID and answers are required' });
    }

    // Get quiz session
    const quizSession = await prisma.quizSession.findUnique({
      where: { id: sessionId },
      include: {
        course: true
      }
    });

    if (!quizSession) {
      return res.status(404).json({ message: 'Quiz session not found' });
    }

    if (quizSession.userId !== userId) {
      return res.status(403).json({ message: 'Unauthorized access to quiz session' });
    }

    if (quizSession.isCompleted) {
      return res.status(400).json({ message: 'Quiz session already completed' });
    }

    if (quizSession.expiresAt < new Date()) {
      return res.status(400).json({ message: 'Quiz session has expired' });
    }

    // Parse question mapping
    const questionMapping: QuestionMapping[] = JSON.parse(quizSession.questionMapping);
    
    // Validate answers
    const validation = validateQuizAnswers(answers, questionMapping);
    
    // Passing score is 80% (not 100%)
    const passingScore = Math.ceil(validation.totalQuestions * 0.8);
    const isPerfectScore = validation.score >= passingScore; // TRUE if ≥80%
    const now = new Date();
    
    // If not passing score (below 80%), set cooldown for 10 minutes
    const cooldownUntil = isPerfectScore ? null : new Date(now.getTime() + 10 * 60 * 1000);

    // Mark quiz session as completed
    await prisma.quizSession.update({
      where: { id: sessionId },
      data: { isCompleted: true }
    });

    // Record the quiz attempt
    const quizAttempt = await prisma.quizAttempt.create({
      data: {
        userId: userId,
        courseId: quizSession.courseId,
        score: validation.score,
        totalQuestions: validation.totalQuestions,
        isPerfectScore: isPerfectScore,
        cooldownUntil: cooldownUntil,
        sessionId: sessionId,
        pointsEarned: gamificationScore || 0, // Simpan gamification points
        correctStreak: maxStreak || 0 // Simpan max streak
      }
    });

    // Return detailed results
    const detailedResults = questionMapping.map((mapping, index) => {
      const userAnswer = answers[index];
      const isCorrect = validation.correctAnswers[index];
      
      return {
        questionIndex: index,
        originalQuestionId: mapping.originalQuestionId,
        userAnswerIndex: userAnswer,
        correctAnswerIndex: mapping.correctAnswerIndex,
        isCorrect: isCorrect
      };
    });

    return res.status(201).json({ 
      message: 'Quiz completed successfully',
      attemptId: quizAttempt.id,
      score: validation.score,
      totalQuestions: validation.totalQuestions,
      isPerfectScore: isPerfectScore,
      cooldownUntil: cooldownUntil,
      nextAttemptIn: cooldownUntil ? Math.ceil((cooldownUntil.getTime() - now.getTime()) / 1000) : 0,
      detailedResults: detailedResults,
      sessionId: sessionId
    });

  } catch (error) {
    console.error('Submit randomized quiz error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}


