// src/pages/api/auth/refresh-token.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../lib/prisma'
import { extractTokenFromRequest } from '../../../utils/tokenUtils'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    const token = extractTokenFromRequest(req);
    
    if (!token) {
      return res.status(401).json({ 
        message: 'Token tidak ditemukan',
        error: 'TOKEN_MISSING'
      })
    }

    let userId: number;
    let userEmail: string;
    let userRole: string;

    // Handle demo tokens (always valid for refresh)
    if (token === 'demo-admin-token-12345') {
      userId = 1;
      userEmail = 'admin@tni.au.mil.id';
      userRole = 'admin';
    } else if (token === 'demo-user-token-12345') {
      userId = 2;
      userEmail = 'demo@tni.au.mil.id';
      userRole = 'user';
    } else {
      // For real JWT, extract user info even if expired
      try {
        const decoded = jwt.decode(token) as any; // Decode without verification
        if (!decoded || !decoded.userId) {
          return res.status(401).json({ 
            message: 'Token tidak valid',
            error: 'INVALID_TOKEN_FORMAT'
          });
        }
        userId = decoded.userId;
        userEmail = decoded.email || 'unknown@example.com';
        userRole = decoded.role || 'user';
      } catch (decodeError) {
        return res.status(401).json({ 
          message: 'Token tidak dapat dibaca',
          error: 'TOKEN_DECODE_FAILED'
        });
      }
    }

    // Get user from database to ensure they still exist
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan' })
    }

    // Generate new session ID
    const sessionId = `${user.id}_${Date.now()}_${Math.random().toString(36).substring(7)}`
    const userAgent = req.headers['user-agent'] || 'Unknown'
    
    // Generate new JWT token dengan expiry 7 hari
    const newToken = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role,
        sessionId: sessionId,
        device: userAgent.substring(0, 100),
        loginTime: new Date().toISOString(),
        refreshed: true,
        refreshedAt: new Date().toISOString()
      },
      process.env.JWT_SECRET || 'cyberaware-secret-key-2025',
      { expiresIn: '7d' }
    )

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user

    res.status(200).json({
      message: 'Token berhasil di-refresh',
      user: userWithoutPassword,
      token: newToken,
      sessionInfo: {
        sessionId: sessionId,
        device: userAgent.substring(0, 100),
        refreshTime: new Date().toISOString(),
        expiresIn: '7 days'
      }
    })
  } catch (error) {
    console.error('Refresh token error:', error)
    res.status(500).json({ 
      message: 'Internal server error',
      error: 'REFRESH_FAILED'
    })
  }
}

