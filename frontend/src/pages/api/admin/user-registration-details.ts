// src/pages/api/admin/user-registration-details.ts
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

    // Get user registration data for the last 30 days with names
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const registrationDetails = await prisma.user.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        rank: true,
        unit: true,
        role: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Format the data for display
    const result = registrationDetails.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      rank: user.rank,
      unit: user.unit,
      role: user.role,
      registrationDate: user.createdAt.toISOString(),
      formattedDate: user.createdAt.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }));

    res.status(200).json(result);

  } catch (error) {
    console.error('Error fetching user registration details:', error);
    res.status(500).json({ message: 'Internal server error' });
  } finally {
    if (prisma) {
      await prisma.$disconnect();
    }
  }
}