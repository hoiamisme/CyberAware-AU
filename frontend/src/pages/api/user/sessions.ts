// src/pages/api/user/sessions.ts - Manage user sessions
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method tidak diizinkan' })
  }

  try {
    // Get token from header
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan' })
    }

    const token = authHeader.replace('Bearer ', '')
    
    // Verify token - handle demo tokens
    let decoded: any
    
    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { 
        userId: 1, 
        email: 'admin@tni.au.mil.id', 
        role: 'admin',
        sessionId: 'demo-admin-session',
        device: 'Demo Admin Device',
        loginTime: new Date().toISOString(),
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours from now
      }
    } else if (token === 'demo-user-token-12345') {
      decoded = { 
        userId: 2, 
        email: 'demo@tni.au.mil.id', 
        role: 'user',
        sessionId: 'demo-user-session',
        device: 'Demo User Device',
        loginTime: new Date().toISOString(),
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours from now
      }
    } else {
      // Verify real JWT token
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025')
      } catch (jwtError: any) {
        return res.status(401).json({ error: 'Token tidak valid' })
      }
    }

    // Return session info
    const sessionInfo = {
      currentSession: {
        sessionId: decoded.sessionId || 'legacy',
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        device: decoded.device || 'Unknown',
        loginTime: decoded.loginTime || 'Unknown',
        tokenExpiry: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : 'Demo token (no expiry)'
      },
      message: 'Sistem sekarang mendukung multiple sessions per user'
    }

    res.status(200).json(sessionInfo)

  } catch (error: any) {
    console.error('Sessions API error:', error)
    
    // Handle specific date errors
    if (error.message?.includes('Invalid time value')) {
      console.error('Date conversion error - likely invalid exp value in token')
      return res.status(500).json({ error: 'Error parsing token expiry date' })
    }
    
    res.status(500).json({ error: 'Internal server error' })
  }
}
