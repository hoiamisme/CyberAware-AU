// src/pages/api/simple/profile.ts - Simple Profile Update API
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { getPrismaClient } from '../../../lib/prisma'



export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  let prisma;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method tidak diizinkan' })
  }

  try {
    // Get connected Prisma client
    prisma = await getPrismaClient();
    // Get token from header
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan' })
    }

    const token = authHeader.replace('Bearer ', '')
    console.log('Received token length:', token.length)
    console.log('Token type:', token.substring(0, 10) + '...')

    // Verify token - handle demo tokens
    let decoded: any
    
    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, email: 'admin@tni.au.mil.id', role: 'admin' }
      console.log('Using demo admin token')
    } else if (token === 'demo-user-token-12345') {
      decoded = { userId: 2, email: 'demo@tni.au.mil.id', role: 'user' }
      console.log('Using demo user token')
    } else {
      // Verify real JWT token
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025')
        console.log('Token verified successfully, userId:', decoded.userId)
      } catch (jwtError: any) {
        console.error('JWT verification error:', jwtError.message)
        const errorMsg = jwtError.name === 'JsonWebTokenError' ? 
          'Format token tidak valid - JWT malformed' : 
          jwtError.name === 'TokenExpiredError' ? 
          'Token sudah kedaluarsa' : 
          'Token tidak valid'
        return res.status(401).json({ error: errorMsg })
      }
    }

    // Get data from request
    const { name, rank, unit } = req.body
    console.log('Profile update request:')
    console.log('- User ID:', decoded.userId)
    console.log('- Session ID:', decoded.sessionId || 'legacy')
    console.log('- Update data:', { name, rank, unit })

    // Validate required fields
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Nama harus diisi' })
    }

    // Update user in database (user can only update their own profile)
    console.log('Updating profile for user ID:', decoded.userId)
    const updatedUser = await prisma.user.update({
      where: { 
        id: decoded.userId  // Security: Only update own profile
      },
      data: {
        name: name.trim(),
        rank: rank?.trim() || null,
        unit: unit?.trim() || null,
        updatedAt: new Date()
      }
    })

    console.log('User updated successfully:', updatedUser.id)

    // Return success without password
    const { password, ...userResponse } = updatedUser
    
    res.status(200).json({
      success: true,
      message: 'Profil berhasil diperbarui',
      user: userResponse
    })

  } catch (error) {
    console.error('Error updating profile:', error)
    
    if (error instanceof Error) {
      // Check if it's a Prisma error
      if (error.message.includes('Record to update not found')) {
        return res.status(404).json({ error: 'User tidak ditemukan' })
      }
    }
    
    res.status(500).json({ 
      error: 'Gagal memperbarui profil: ' + (error as Error).message 
    })
  } finally {
    if (prisma) { await prisma.$disconnect(); }
  }
}




