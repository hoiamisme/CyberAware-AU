// src/pages/api/auth/reset-password/verify-answers.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../../lib/prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here-change-in-production'

export default async function verifyAnswersHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const prisma = await getPrismaClient()
    const { email, answers } = req.body

    if (!email || !answers || answers.length !== 3) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email dan 3 jawaban harus diisi' 
      })
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        securityAnswer1: true,
        securityAnswer2: true,
        securityAnswer3: true
      }
    })

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'Email tidak ditemukan' 
      })
    }

    // Verify answers (already normalized to lowercase in frontend)
    const answer1Match = await bcrypt.compare(answers[0], user.securityAnswer1 || '')
    const answer2Match = await bcrypt.compare(answers[1], user.securityAnswer2 || '')
    const answer3Match = await bcrypt.compare(answers[2], user.securityAnswer3 || '')

    if (!answer1Match || !answer2Match || !answer3Match) {
      return res.status(401).json({ 
        success: false, 
        message: 'Satu atau lebih jawaban tidak sesuai. Silakan coba lagi.' 
      })
    }

    // Generate temporary token for password reset (valid for 15 minutes)
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        purpose: 'password-reset'
      },
      JWT_SECRET,
      { expiresIn: '15m' }
    )

    res.status(200).json({
      success: true,
      token,
      message: 'Verifikasi berhasil'
    })
  } catch (error) {
    console.error('Verify answers error:', error)
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    })
  }
}
