import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import { validateServerTokenDetailed, extractTokenFromRequest } from '../../../utils/tokenUtils';



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const token = extractTokenFromRequest(req);
    
    console.log('API Debug - Token extracted:', {
      exists: !!token,
      length: token?.length,
      preview: token ? `${token.substring(0, 20)}...` : 'null'
    });
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const validation = validateServerTokenDetailed(token);
    
    console.log('API Debug - Token validation:', {
      success: validation.success,
      error: validation.error,
      hasPayload: !!validation.payload
    });
    
    if (!validation.success) {
      console.error('Token validation failed:', validation.error, validation.message);
      return res.status(401).json({ message: validation.message || 'Invalid token' });
    }
    
    const decoded = validation.payload!;
    
    if (!decoded.userId) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }
    
    const { days = 7 } = req.query;
    
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - parseInt(days as string));

    // Get all completed study sessions for the user in the date range
    const studySessions = await prisma.studySession.findMany({
      where: {
        userId: decoded.userId,
        endTime: {
          not: null,
          gte: startDate,
          lte: endDate
        }
      },
      select: {
        startTime: true,
        endTime: true,
        course: {
          select: {
            title: true
          }
        }
      }
    });

    // Calculate total study time per day
    const dailyStats: { [date: string]: number } = {};
    
    studySessions.forEach(session => {
      if (session.endTime) {
        const date = session.startTime.toISOString().split('T')[0];
        const duration = Math.round((session.endTime.getTime() - session.startTime.getTime()) / (1000 * 60));
        
        if (!dailyStats[date]) {
          dailyStats[date] = 0;
        }
        dailyStats[date] += duration;
      }
    });

    // Calculate average
    const totalDays = parseInt(days as string);
    const totalMinutes = Object.values(dailyStats).reduce((sum, minutes) => sum + minutes, 0);
    const averageMinutesPerDay = totalDays > 0 ? Math.round(totalMinutes / totalDays) : 0;

    // Get today's study time
    const today = new Date().toISOString().split('T')[0];
    const todayMinutes = dailyStats[today] || 0;

    return res.status(200).json({
      averageMinutesPerDay,
      todayMinutes,
      totalSessions: studySessions.length,
      dailyStats
    });

  } catch (error) {
    console.error('Get study stats error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}


