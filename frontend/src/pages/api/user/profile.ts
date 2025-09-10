// src/pages/api/user/profile.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { prisma, connectPrisma } from '../../../lib/prisma'
import { withAuth, AuthenticatedRequest } from '../../../lib/auth'
import { applySecurityHeaders } from '../../../lib/security'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Apply security headers
  applySecurityHeaders(res)
  
  if (req.method === 'GET') {
    return withAuth(getProfile)(req, res)
  } else if (req.method === 'PUT') {
    return withAuth(updateProfile)(req, res)
  } else {
    res.setHeader('Allow', ['GET', 'PUT'])
    return res.status(405).json({ error: 'Method not allowed' })
  }
}

async function getProfile(req: AuthenticatedRequest, res: NextApiResponse) {
  try {
    // Ensure database connection
    await connectPrisma()
    
    const userId = req.user!.userId
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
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

async function updateProfile(req: AuthenticatedRequest, res: NextApiResponse) {
  try {
    // Ensure database connection
    await connectPrisma()
    
    const userId = req.user!.userId
    const { name, rank, unit } = req.body

    console.log('Update profile request:', { name, rank, unit, userId })

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Nama harus diisi' })
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name.trim(),
        rank: rank?.trim() || null,
        unit: unit?.trim() || null,
        updatedAt: new Date()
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

    console.log('Profile updated successfully:', updatedUser.id, updatedUser.name)

    // Remove password from response
    const { password, ...userProfile } = updatedUser

    res.status(200).json(userProfile)
  } catch (error) {
    console.error('Error updating profile:', error)
    res.status(500).json({ error: 'Gagal memperbarui profil: ' + (error as Error).message })
  }
}
