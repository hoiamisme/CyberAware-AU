import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  let prisma;
  try {
    prisma = await getPrismaClient();
    
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const user = await prisma.user.findFirst({
      where: {
        role: 'admin'
      }
    });

    if (!user) {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const [recentUsers, recentEnrollments] = await Promise.all([
      prisma.user.findMany({
        where: {
          role: 'user'
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 2,
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true
        }
      }),
      
      prisma.enrollment.findMany({
        include: {
          user: {
            select: {
              name: true
            }
          },
          course: {
            select: {
              title: true
            }
          }
        },
        orderBy: {
          enrolledAt: 'desc'
        },
        take: 2
      })
    ]);

    interface Activity {
      type: string;
      title: string;
      description: string;
      icon: string;
      color: string;
    }
    
    const activities: Activity[] = [];

    recentUsers.forEach((user: any) => {
      activities.push({
        type: 'user_registration',
        title: 'User baru mendaftar',
        description: `${user.name} - ${getTimeAgo(user.createdAt)}`,
        icon: '🔐',
        color: 'blue'
      });
    });

    recentEnrollments.forEach((enrollment: any) => {
      if (enrollment.status === 'completed') {
        activities.push({
          type: 'course_completed',
          title: 'Kursus diselesaikan',
          description: `${enrollment.course.title} - ${enrollment.user.name}`,
          icon: '🛡️',
          color: 'green'
        });
      } else {
        activities.push({
          type: 'quiz_submission',
          title: 'Quiz submission',
          description: `${enrollment.course.title} - ${enrollment.user.name}`,
          icon: '🔒',
          color: 'yellow'
        });
      }
    });

    const sortedActivities = activities.slice(0, 3);

    if (sortedActivities.length === 0) {
      sortedActivities.push({
        type: 'no_activity',
        title: 'Belum ada aktivitas',
        description: 'Sistem siap menerima pengguna baru',
        icon: '🔐',
        color: 'gray'
      });
    }

    res.status(200).json({ activities: sortedActivities });
  } catch (error) {
    console.error('Error fetching admin activities:', error);
    res.status(500).json({ message: 'Internal server error' });
  } finally {
    if (prisma) { 
      await prisma.$disconnect(); 
    }
  }
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInMinutes < 60) {
    return `${diffInMinutes} menit lalu`;
  } else if (diffInHours < 24) {
    return `${diffInHours} jam lalu`;
  } else {
    return `${diffInDays} hari lalu`;
  }
}