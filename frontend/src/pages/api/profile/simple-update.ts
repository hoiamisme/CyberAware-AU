import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method tidak diizinkan' })
  }

  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    const { userId, name, rank, unit } = req.body

    // Validasi input
    if (!userId) {
      return res.status(400).json({ error: 'User ID harus diisi' })
    }

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Nama harus diisi' })
    }

    console.log('Updating profile for user:', userId, 'with data:', { name, rank, unit })

    // Update user langsung tanpa token
    const updatedUser = await prisma.user.update({
      where: { id: parseInt(userId) },
      data: {
        name: name.trim(),
        rank: rank?.trim() || null,
        unit: unit?.trim() || null,
        updatedAt: new Date()
      },
      select: {
        id: true,
        name: true,
        email: true,
        rank: true,
        unit: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    })

    console.log('Profile updated successfully:', updatedUser)

    res.status(200).json({
      message: 'Profil berhasil diperbarui',
      user: updatedUser
    })

  } catch (error: any) {
    console.error('Error updating profile:', error)
    
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'User tidak ditemukan' })
    }
    
    res.status(500).json({ 
      error: 'Gagal memperbarui profil: ' + (error.message || 'Unknown error')
    })
  } finally {
    if (prisma) { await prisma.$disconnect(); }
  }
}




