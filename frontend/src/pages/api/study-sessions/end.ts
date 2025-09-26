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

    // Find active session for this user and course
    const activeSession = await prisma.studySession.findFirst({
      where: {
        userId: decoded.userId,
        courseId: parseInt(courseId),
        endTime: null
      }
    });

    if (!activeSession) {
      return res.status(404).json({ message: 'No active session found' });
    }

    // Update session with end time
    const updatedSession = await prisma.studySession.update({
      where: {
        id: activeSession.id
      },
      data: {
        endTime: new Date()
      }
    });

    // Calculate session duration in minutes
    const duration = Math.round((updatedSession.endTime!.getTime() - updatedSession.startTime.getTime()) / (1000 * 60));

    return res.status(200).json({ 
      message: 'Study session ended',
      sessionId: updatedSession.id,
      duration: duration
    });

  } catch (error) {
    console.error('End study session error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}


