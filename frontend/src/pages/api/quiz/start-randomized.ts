import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { extractTokenFromRequest, validateServerTokenDetailed } from '../../../utils/tokenUtils';
import { randomizeQuiz, generateSessionId, OriginalQuizQuestion } from '../../../utils/quizRandomizer';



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
    const { courseId } = req.body;
    
    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' });
    }

    // Check if user can attempt quiz (cooldown check)
    const now = new Date();
    const latestAttempt = await prisma.quizAttempt.findFirst({
      where: {
        userId: userId,
        courseId: parseInt(courseId)
      },
      orderBy: {
        attemptedAt: 'desc'
      }
    });

    // If latest attempt is not perfect score and cooldown is still active
    if (latestAttempt && !latestAttempt.isPerfectScore && 
        latestAttempt.cooldownUntil && latestAttempt.cooldownUntil > now) {
      const cooldownRemaining = Math.ceil((latestAttempt.cooldownUntil.getTime() - now.getTime()) / 1000);
      return res.status(429).json({ 
        message: 'Quiz masih dalam cooldown',
        cooldownRemaining: cooldownRemaining,
        canAttemptQuiz: false
      });
    }

    // Get course with quizzes and options
    const course = await prisma.course.findUnique({
      where: { id: parseInt(courseId) },
      include: {
        quizzes: {
          include: {
            options: {
              orderBy: { order: 'asc' }
            }
          },
          orderBy: { id: 'asc' }
        }
      }
    });

    if (!course || !course.quizzes.length) {
      return res.status(404).json({ message: 'No quizzes found for this course' });
    }

    // Check if user already has an active quiz session
    const existingSession = await prisma.quizSession.findFirst({
      where: {
        userId: userId,
        courseId: parseInt(courseId),
        isCompleted: false,
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (existingSession) {
      // Return existing session
      const questionMapping = JSON.parse(existingSession.questionMapping);
      
      // Get randomized questions using existing mapping
      const originalQuestions: OriginalQuizQuestion[] = course.quizzes.map(quiz => ({
        id: quiz.id,
        question: quiz.question,
        answer: quiz.answer,
        options: quiz.options.map(option => ({
          id: option.id,
          text: option.text,
          order: option.order
        }))
      }));

      // Reconstruct randomized quiz from mapping
      const randomizedQuestions = questionMapping.map((mapping: any, index: number) => {
        const originalQuestion = originalQuestions.find(q => q.id === mapping.originalQuestionId);
        if (!originalQuestion) return null;

        const randomizedOptions = mapping.optionMapping.map((optMapping: any) => {
          const originalOption = originalQuestion.options.find(opt => opt.id === optMapping.originalOptionId);
          return {
            id: `${originalQuestion.id}_${optMapping.originalOptionId}_${optMapping.randomizedIndex}`,
            originalId: optMapping.originalOptionId,
            text: originalOption?.text,
            randomizedOrder: optMapping.randomizedIndex,
            originalOrder: optMapping.originalIndex
          };
        });

        return {
          id: parseInt(`${originalQuestion.id}${index}`),
          originalId: originalQuestion.id,
          question: originalQuestion.question,
          options: randomizedOptions,
          correctAnswerIndex: mapping.correctAnswerIndex,
          originalCorrectAnswer: originalQuestion.answer
        };
      }).filter(Boolean);

      return res.status(200).json({
        sessionId: existingSession.id,
        questions: randomizedQuestions,
        expiresAt: existingSession.expiresAt,
        isExistingSession: true
      });
    }

    // Create new randomized quiz session
    const originalQuestions: OriginalQuizQuestion[] = course.quizzes.map(quiz => ({
      id: quiz.id,
      question: quiz.question,
      answer: quiz.answer,
      options: quiz.options.map(option => ({
        id: option.id,
        text: option.text,
        order: option.order
      }))
    }));

    const { randomizedQuestions, sessionMapping } = randomizeQuiz(originalQuestions);
    
    // Session expires in 2 hours
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 2);

    const sessionId = generateSessionId();

    // Save quiz session to database
    const quizSession = await prisma.quizSession.create({
      data: {
        id: sessionId,
        userId: userId,
        courseId: parseInt(courseId),
        questionMapping: JSON.stringify(sessionMapping),
        expiresAt: expiresAt
      }
    });

    return res.status(201).json({
      sessionId: quizSession.id,
      questions: randomizedQuestions,
      expiresAt: quizSession.expiresAt,
      isExistingSession: false
    });

  } catch (error) {
    console.error('Start randomized quiz error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}


