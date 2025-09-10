// src/pages/api/auth/generate-fresh-token.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const { userId, email, role } = req.body
    
    if (!userId || !email || !role) {
      return res.status(400).json({ 
        message: 'userId, email, dan role harus diisi',
        required: ['userId', 'email', 'role']
      })
    }

    // Generate session ID for fresh token
    const sessionId = `${userId}_${Date.now()}_${Math.random().toString(36).substring(7)}`
    
    // Generate JWT token dengan expiry 7 hari
    const token = jwt.sign(
      { 
        userId: parseInt(userId), 
        email: email, 
        role: role,
        sessionId: sessionId,
        device: 'fresh-token-generation',
        loginTime: new Date().toISOString(),
        generatedAt: new Date().toISOString()
      },
      process.env.JWT_SECRET || 'cyberaware-secret-key-2025',
      { expiresIn: '7d' }
    )

    res.status(200).json({
      message: 'Fresh token generated successfully',
      token: token,
      expiresIn: '7 days',
      sessionInfo: {
        sessionId: sessionId,
        generatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    })
  } catch (error) {
    console.error('Generate fresh token error:', error)
    res.status(500).json({ 
      message: 'Internal server error',
      error: 'Failed to generate fresh token'
    })
  }
}
