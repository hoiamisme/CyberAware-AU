// src/pages/api/user/change-password.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { applySecurityHeaders } from '../../../lib/security'



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  // Apply security headers
  applySecurityHeaders(res)
  
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const token = req.headers.authorization?.replace('Bearer ', '')
    
    if (!token) {
      return res.status(401).json({ error: 'Token tidak ditemukan' })
    }

    // Handle demo tokens
    let decoded: any
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, email: 'admin@tni.au.mil.id', role: 'admin' }
    } else if (token === 'demo-user-token-12345') {
      decoded = { userId: 2, email: 'demo@tni.au.mil.id', role: 'user' }
    } else {
      // Verify real JWT token
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
      } catch (jwtError) {
        return res.status(401).json({ error: 'Token tidak valid' })
      }
    }
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Password lama dan baru harus diisi' })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password baru minimal 6 karakter' })
    }

    // Get current user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    })

    if (!user) {
      return res.status(404).json({ error: 'User tidak ditemukan' })
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password)
    
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Password lama tidak benar' })
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10)

    // Update password
    await prisma.user.update({
      where: { id: decoded.userId },
      data: {
        password: hashedNewPassword
      }
    })

    res.status(200).json({ message: 'Password berhasil diubah' })
  } catch (error) {
    console.error('Error changing password:', error)
    res.status(500).json({ error: 'Gagal mengubah password' })
  }
}



