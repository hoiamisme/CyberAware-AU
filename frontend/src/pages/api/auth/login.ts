// src/pages/api/auth/login.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../lib/prisma'
import { loggers } from '../../../lib/logger'
import { metricsHelpers } from '../../../lib/metrics'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const startTime = Date.now();
  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'Unknown';
  
  // Log API request
  loggers.api.request('POST', '/api/auth/login', undefined, ip);

  if (req.method !== 'POST') {
    loggers.api.response('POST', '/api/auth/login', 405, Date.now() - startTime);
    return res.status(405).json({ message: 'Method not allowed' })
  }

  let prisma;
  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    
    const { email, password } = req.body

    if (!email || !password) {
      loggers.api.response('POST', '/api/auth/login', 400, Date.now() - startTime);
      return res.status(400).json({ message: 'Email dan password harus diisi' })
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      loggers.user.failed_login(email, ip);
      loggers.api.response('POST', '/api/auth/login', 401, Date.now() - startTime);
      return res.status(401).json({ message: 'Email atau password salah' })
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      loggers.user.failed_login(email, ip);
      loggers.security.suspicious_activity(user.id, 'invalid_password', ip);
      loggers.api.response('POST', '/api/auth/login', 401, Date.now() - startTime);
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

    // Log successful login
    loggers.user.login(user.id, ip);

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user

    loggers.api.response('POST', '/api/auth/login', 200, Date.now() - startTime);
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
    loggers.api.error('POST', '/api/auth/login', error);
    loggers.api.response('POST', '/api/auth/login', 500, Date.now() - startTime);
    res.status(500).json({ message: 'Internal server error' })
  } finally {
    if (prisma) {
      await prisma.$disconnect();
    }
  }
}



