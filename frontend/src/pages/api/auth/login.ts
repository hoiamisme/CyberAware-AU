// src/pages/api/auth/login.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  let prisma;
  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password harus diisi' })
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return res.status(401).json({ message: 'Email atau password salah' })
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email atau password salah' })
    }

    // Generate session ID untuk multiple sessions
    const sessionId = `${user.id}_${Date.now()}_${Math.random().toString(36).substring(7)}`
    const userAgent = req.headers['user-agent'] || 'Unknown'
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown'
    
    // Generate JWT token dengan session info dan expiry 7 hari untuk development
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role,
        sessionId: sessionId,
        device: userAgent.substring(0, 100), // Limit length
        loginTime: new Date().toISOString()
      },
      process.env.JWT_SECRET || 'cyberaware-secret-key-2025',
      { expiresIn: '7d' } // 7 hari untuk development
    )

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user

    res.status(200).json({
      message: 'Login berhasil',
      user: userWithoutPassword,
      token,
      sessionInfo: {
        sessionId: sessionId,
        device: userAgent.substring(0, 100),
        ipAddress: ipAddress,
        loginTime: new Date().toISOString()
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ message: 'Internal server error' })
  } finally {
    if (prisma) {
      await prisma.$disconnect();
    }
  }
}



