// src/pages/api/auth/register.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import bcrypt from 'bcryptjs'
import { getPrismaClient } from '../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const { name, email, password, rank, unit } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan password harus diisi' })
    }

    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email }
    })

    if (existingEmail) {
      return res.status(409).json({ message: 'Email sudah terdaftar', field: 'email' })
    }

    // Check if name already exists
    const existingName = await prisma.user.findFirst({
      where: { name }
    })

    if (existingName) {
      return res.status(409).json({ message: 'Nama sudah terdaftar', field: 'name' })
    }

    // Check if password already exists (hash comparison)
    const allUsers = await prisma.user.findMany({
      select: { password: true }
    })
    
    for (const user of allUsers) {
      const passwordMatch = await bcrypt.compare(password, user.password)
      if (passwordMatch) {
        return res.status(409).json({ message: 'Password sudah digunakan', field: 'password' })
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create new user
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'student',
        rank: rank || null,
        unit: unit || null
      }
    })

    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser

    res.status(201).json({
      message: 'Registrasi berhasil',
      user: userWithoutPassword
    })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}


