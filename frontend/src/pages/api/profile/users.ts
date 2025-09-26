import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method tidak diizinkan' })
  }

  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    // Ambil semua user tanpa password
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        rank: true,
        unit: true,
        role: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: {
        name: 'asc'
      }
    })

    res.status(200).json(users)

  } catch (error: any) {
    console.error('Error fetching users:', error)
    res.status(500).json({ 
      error: 'Gagal mengambil data user: ' + (error.message || 'Unknown error')
    })
  } finally {
    if (prisma) { await prisma.$disconnect(); }
  }
}




