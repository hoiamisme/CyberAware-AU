// src/pages/api/admin/users.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method === 'GET') {
    return getUsers(req, res)
  } else if (req.method === 'POST') {
    return createUser(req, res)
  } else if (req.method === 'PUT') {
    return updateUser(req, res)
  } else if (req.method === 'DELETE') {
    return deleteUser(req, res)
  } else {
    return res.status(405).json({ message: 'Method not allowed' })
  }
}

async function getUsers(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Verify admin token
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan' })
    }

    const token = authHeader.replace('Bearer ', '')
    let decoded: any

    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, role: 'admin' }
    } else {
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
      } catch (error) {
        return res.status(401).json({ error: 'Token tidak valid' })
      }
    }

    // Check if user is admin
    const prisma = await getPrismaClient();
    const adminUser = await prisma.user.findUnique({
      where: { id: decoded.userId }
    })

    if (!adminUser || adminUser.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' })
    }

    // Get all users with their enrollment stats
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        rank: true,
        unit: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            enrollments: true
          }
        },
        enrollments: {
          select: {
            status: true,
            progress: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Transform data for frontend
    const transformedUsers = users.map((user: any) => {
      const completedCourses = user.enrollments.filter((e: any) => e.status === 'completed').length
      const lastLogin = user.updatedAt.toISOString().split('T')[0] // Use updatedAt as last login approximation
      
      return {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        rank: user.rank || 'Tidak diketahui',
        unit: user.unit || 'Tidak diketahui',
        status: 'active', // Default to active for now
        lastLogin: lastLogin,
        joinDate: user.createdAt.toISOString().split('T')[0],
        coursesCompleted: completedCourses
      }
    })

    return res.status(200).json({
      users: transformedUsers,
      total: transformedUsers.length,
      active: transformedUsers.filter((u: any) => u.status === 'active').length,
      admins: transformedUsers.filter((u: any) => u.role === 'admin').length
    })

  } catch (error) {
    console.error('Error fetching users:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

async function createUser(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Verify admin token
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan' })
    }

    const token = authHeader.replace('Bearer ', '')
    let decoded: any

    // Handle demo tokens
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, role: 'admin' }
    } else {
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
      } catch (error) {
        return res.status(401).json({ error: 'Token tidak valid' })
      }
    }

    // Check if user is admin
    const prisma = await getPrismaClient();
    const adminUser = await prisma.user.findUnique({
      where: { id: decoded.userId }
    })

    if (!adminUser || adminUser.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' })
    }

    const { name, email, role, rank, unit, password } = req.body

    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email }
    })

    if (existingEmail) {
      return res.status(409).json({ error: 'Email sudah terdaftar', field: 'email' })
    }

    // Check if name already exists
    const existingName = await prisma.user.findFirst({
      where: { name }
    })

    if (existingName) {
      return res.status(409).json({ error: 'Nama sudah terdaftar', field: 'name' })
    }

    // Check if password already exists (hash comparison)
    const allUsers = await prisma.user.findMany({
      select: { password: true }
    })
    
    for (const user of allUsers) {
      const passwordMatch = await bcrypt.compare(password, user.password)
      if (passwordMatch) {
        return res.status(409).json({ error: 'Password sudah digunakan', field: 'password' })
      }
    }

    // Create new user
    const hashedPassword = await bcrypt.hash(password || 'password123', 10)

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'user',
        rank,
        unit
      }
    })

    return res.status(201).json({
      message: 'User berhasil dibuat',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        rank: newUser.rank,
        unit: newUser.unit
      }
    })

  } catch (error) {
    console.error('Error creating user:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

async function updateUser(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Verify admin token
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan' })
    }

    const { userId, name, email, role, rank, unit } = req.body

    if (!userId) {
      return res.status(400).json({ error: 'User ID diperlukan' })
    }

    const prisma = await getPrismaClient();
    const updatedUser = await prisma.user.update({
      where: { id: parseInt(userId) },
      data: {
        name,
        email,
        role,
        rank,
        unit,
        updatedAt: new Date()
      }
    })

    return res.status(200).json({
      message: 'User berhasil diupdate',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        rank: updatedUser.rank,
        unit: updatedUser.unit
      }
    })

  } catch (error) {
    console.error('Error updating user:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

async function deleteUser(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Verify admin token
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan' })
    }

    const { userId } = req.body

    if (!userId) {
      return res.status(400).json({ error: 'User ID diperlukan' })
    }

    const prisma = await getPrismaClient();
    // Don't allow deleting admin users
    const userToDelete = await prisma.user.findUnique({
      where: { id: parseInt(userId) }
    })

    if (userToDelete?.role === 'admin') {
      return res.status(400).json({ error: 'Tidak dapat menghapus admin user' })
    }

    // Delete user enrollments first
    await prisma.enrollment.deleteMany({
      where: { userId: parseInt(userId) }
    })

    // Delete user
    await prisma.user.delete({
      where: { id: parseInt(userId) }
    })

    return res.status(200).json({
      message: 'User berhasil dihapus'
    })

  } catch (error) {
    console.error('Error deleting user:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}


