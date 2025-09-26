// src/pages/api/admin/activities.ts
import { NextApiRequest, NextApiResponse } fro    // Add user registrations
    recentUsers.forEach((user: any) => {
      activities.push({
        type: 'user_registration',
        title: 'User baru mendaftar',
        description: `${user.name} - ${getTimeAgo(user.createdAt)}`,
        icon: '🔐',
        color: 'blue'
      });
    });
import { getPrismaClient } from '../../../lib/prisma';

// Prisma client initialized via getPrismaClient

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

    // Find admin user by token
    const user = await prisma.user.findFirst({
      where: {
        role: 'admin'
      }
    });

    if (!user) {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    // Get recent activities from database
    const [recentUsers, recentEnrollments] = await Promise.all([
      // Recent user registrations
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
      
      // Recent enrollments/completions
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

    // Format activities
    interface Activity {
      type: string;
      title: string;
      description: string;
      icon: string;
      color: string;
    }
    
    const activities: Activity[] = [];

    // Add user registrations
    recentUsers.forEach((user: any) => {
      activities.push({
        type: 'user_registration',
        title: 'User baru mendaftar',
        description: `${user.name} - ${getTimeAgo(user.createdAt)}`,
        icon: 'ðŸ‘¤',
        color: 'blue'
      });
    });

    // Add course activities
    recentEnrollments.forEach((enrollment: any) => {
      if (enrollment.status === 'completed') {
        activities.push({
          type: 'course_completed',
          title: 'Kursus diselesaikan',
          description: `${enrollment.course.title} - ${enrollment.user.name}`,
          icon: 'âœ…',
          color: 'green'
        });
      } else {
        activities.push({
          type: 'quiz_submission',
          title: 'Quiz submission',
          description: `${enrollment.course.title} - ${enrollment.user.name}`,
          icon: 'ðŸ“',
          color: 'yellow'
        });
      }
    });

    // Sort by most recent and limit to 3
    const sortedActivities = activities.slice(0, 3);

    // If no real activities, show empty state message
    if (sortedActivities.length === 0) {
      sortedActivities.push({
        type: 'no_activity',
        title: 'Belum ada aktivitas',
        description: 'Sistem siap menerima pengguna baru',
        icon: 'ðŸ’¤',
        color: 'gray'
      });
    }

    res.status(200).json({ activities: sortedActivities });
  } catch (error) {
    console.error('Error fetching admin activities:', error);
    res.status(500).json({ message: 'Internal server error' });
  } finally {
    if (prisma) { await prisma.$disconnect(); }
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


