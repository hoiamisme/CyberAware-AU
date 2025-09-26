import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { validateServerTokenDetailed, extractTokenFromRequest } from '../../../utils/tokenUtils';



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

    const validation = validateServerTokenDetailed(token);
    
    if (!validation.success) {
      console.error('Token validation failed:', validation.error, validation.message);
      return res.status(401).json({ message: validation.message || 'Invalid token' });
    }
    
    const decoded = validation.payload!;
    
    if (!decoded.userId) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }
    
    const { courseId } = req.body;
    
    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' });
    }

    // Check if user has any active session for this course
    const activeSession = await prisma.studySession.findFirst({
      where: {
        userId: decoded.userId,
        courseId: parseInt(courseId),
        endTime: null
      }
    });

    if (activeSession) {
      return res.status(400).json({ message: 'Active session already exists for this course' });
    }

    // Create new study session
    const studySession = await prisma.studySession.create({
      data: {
        userId: decoded.userId,
        courseId: parseInt(courseId),
        startTime: new Date()
      }
    });

    return res.status(201).json({ 
      message: 'Study session started',
      sessionId: studySession.id
    });

  } catch (error) {
    console.error('Start study session error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}


