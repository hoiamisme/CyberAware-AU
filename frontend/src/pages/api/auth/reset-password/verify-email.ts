// src/pages/api/auth/reset-password/verify-email.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../../lib/prisma'

export default async function verifyEmailHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const prisma = await getPrismaClient()
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email harus diisi' 
      })
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        securityQuestion1: true,
        securityQuestion2: true,
        securityQuestion3: true
      }
    })

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'Email tidak ditemukan' 
      })
    }

    // Check if user has security questions set
    if (!user.securityQuestion1 || !user.securityQuestion2 || !user.securityQuestion3) {
      return res.status(400).json({ 
        success: false, 
        message: 'Akun Anda tidak memiliki pertanyaan keamanan. Silakan hubungi administrator.' 
      })
    }

    // Return security questions
    res.status(200).json({
      success: true,
      questions: [
        user.securityQuestion1,
        user.securityQuestion2,
        user.securityQuestion3
      ]
    })
  } catch (error) {
    console.error('Verify email error:', error)
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    })
  }
}
