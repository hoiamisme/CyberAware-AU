// src/pages/api/user/profile.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'
import { applySecurityHeaders } from '../../../lib/security'

const prisma = new PrismaClient()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Apply security headers
  applySecurityHeaders(res)
  
  if (req.method === 'GET') {
    return getProfile(req, res)
  } else if (req.method === 'PUT') {
    return updateProfile(req, res)
  } else {
    res.setHeader('Allow', ['GET', 'PUT'])
    return res.status(405).json({ error: 'Method not allowed' })
  }
}

async function getProfile(req: NextApiRequest, res: NextApiResponse) {
  try {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan dalam header Authorization' })
    }
    
    const token = authHeader.replace('Bearer ', '')
    
    if (!token || token === 'null' || token === 'undefined' || token.trim() === '') {
      return res.status(401).json({ error: 'Token kosong atau tidak valid' })
    }

    let decoded: any
    
    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, email: 'admin@tni.au.mil.id', role: 'admin' }
    } else if (token === 'demo-user-token-12345') {
      decoded = { userId: 2, email: 'demo@tni.au.mil.id', role: 'user' }
    } else {
      // Verify real JWT token
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025')
      } catch (jwtError) {
        console.error('JWT verification error in getProfile:', jwtError)
        return res.status(401).json({ error: 'Token tidak valid atau sudah kadaluarsa' })
      }
    }
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        enrollments: {
          include: {
            course: {
              select: {
                title: true,
                level: true
              }
            }
          },
          orderBy: {
            enrolledAt: 'desc'
          }
        },
        certificates: {
          include: {
            course: {
              select: {
                title: true
              }
            }
          },
          orderBy: {
            issuedAt: 'desc'
          }
        }
      }
    })

    if (!user) {
      return res.status(404).json({ error: 'User tidak ditemukan' })
    }

    // Remove password from response
    const { password, ...userProfile } = user

    res.status(200).json(userProfile)
  } catch (error) {
    console.error('Error fetching profile:', error)
    res.status(500).json({ error: 'Gagal memuat profil' })
  }
}

async function updateProfile(req: NextApiRequest, res: NextApiResponse) {
  try {
    const authHeader = req.headers.authorization
    console.log('Auth header received:', authHeader)
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan dalam header Authorization' })
    }
    
    const token = authHeader.replace('Bearer ', '')
    console.log('Extracted token:', token)
    console.log('Token type:', typeof token)
    console.log('Token length:', token?.length)
    
    if (!token || token === 'null' || token === 'undefined' || token.trim() === '') {
      return res.status(401).json({ error: 'Token kosong atau tidak valid' })
    }

    let decoded: any
    
    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, email: 'admin@tni.au.mil.id', role: 'admin' }
      console.log('Using demo admin token for profile update')
    } else if (token === 'demo-user-token-12345') {
      decoded = { userId: 2, email: 'demo@tni.au.mil.id', role: 'user' }
      console.log('Using demo user token for profile update')
    } else {
      // Validate JWT token format before verifying
      const tokenParts = token.split('.')
      if (tokenParts.length !== 3) {
        console.log('Token format invalid - parts count:', tokenParts.length)
        return res.status(401).json({ error: 'Format token tidak valid - bukan JWT yang benar' })
      }

      // Verify real JWT token
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025')
        console.log('Token verified successfully, userId:', decoded.userId)
      } catch (jwtError) {
        console.error('JWT verification error:', jwtError)
        return res.status(401).json({ error: 'Token tidak valid atau sudah kadaluarsa' })
      }
    }

    const { name, rank, unit } = req.body

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Nama harus diisi' })
    }

    const updatedUser = await prisma.user.update({
      where: { id: decoded.userId },
      data: {
        name: name.trim(),
        rank: rank?.trim() || null,
        unit: unit?.trim() || null
      },
      include: {
        enrollments: {
          include: {
            course: {
              select: {
                title: true,
                level: true
              }
            }
          },
          orderBy: {
            enrolledAt: 'desc'
          }
        },
        certificates: {
          include: {
            course: {
              select: {
                title: true
              }
            }
          },
          orderBy: {
            issuedAt: 'desc'
          }
        }
      }
    })

    // Remove password from response
    const { password, ...userProfile } = updatedUser

    res.status(200).json(userProfile)
  } catch (error) {
    console.error('Error updating profile:', error)
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ error: 'Token tidak valid' })
    } else {
      res.status(500).json({ error: 'Gagal memperbarui profil: ' + (error as Error).message })
    }
  }
}
