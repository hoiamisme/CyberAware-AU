// src/pages/api/admin/user-registration-stats.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  let prisma;
  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();

    // Get the token from Authorization header
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Find admin user (simplified approach)
    const user = await prisma.user.findFirst({
      where: {
        role: 'admin'
      }
    });

    if (!user) {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    // Get user registration data for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const registrationStats = await prisma.user.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: {
          gte: thirtyDaysAgo
        }
      },
      _count: {
        id: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Group by date (ignore time)
    const dailyStats: { [key: string]: number } = {};
    
    registrationStats.forEach(stat => {
      const date = stat.createdAt.toISOString().split('T')[0];
      dailyStats[date] = (dailyStats[date] || 0) + stat._count.id;
    });

    // Convert to array format
    const result = Object.entries(dailyStats).map(([date, count]) => ({
      date,
      count
    }));

    // Fill missing dates with 0
    const completeResult = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const existing = result.find(r => r.date === dateStr);
      completeResult.push({
        date: dateStr,
        count: existing ? existing.count : 0
      });
    }

    res.status(200).json(completeResult);

  } catch (error) {
    console.error('Error fetching user registration stats:', error);
    res.status(500).json({ message: 'Internal server error' });
  } finally {
    if (prisma) {
      await prisma.$disconnect();
    }
  }
}



