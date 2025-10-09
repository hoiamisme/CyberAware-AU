// src/pages/api/auth/reset-password/set-new-password.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../../lib/prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here-change-in-production'

export default async function setNewPasswordHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const prisma = await getPrismaClient()
    const { email, newPassword, token } = req.body

    if (!email || !newPassword || !token) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email, password, dan token harus diisi' 
      })
    }

    // Verify token
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any
      
      // Check if token is for password reset
      if (decoded.purpose !== 'password-reset' || decoded.email !== email) {
        return res.status(401).json({ 
          success: false, 
          message: 'Token tidak valid' 
        })
      }
    } catch (jwtError) {
      return res.status(401).json({ 
        success: false, 
        message: 'Token tidak valid atau sudah kadaluarsa' 
      })
    }

    // Validate password length
    if (newPassword.length < 8) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password minimal 8 karakter' 
      })
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // Update user password
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword }
    })

    res.status(200).json({
      success: true,
      message: 'Password berhasil diubah'
    })
  } catch (error) {
    console.error('Set new password error:', error)
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    })
  }
}
