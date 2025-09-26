// src/pages/api/user/upload-photo.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'
import jwt from 'jsonwebtoken'
import formidable from 'formidable'
import fs from 'fs'
import path from 'path'
import { applySecurityHeaders } from '../../../lib/security'

export const config = {
  api: {
    bodyParser: false
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  // Apply security headers
  applySecurityHeaders(res)
  
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const token = req.headers.authorization?.replace('Bearer ', '')
    
    if (!token) {
      return res.status(401).json({ error: 'Token tidak ditemukan' })
    }

    // Handle demo tokens
    let decoded: any
    if (token === 'demo-admin-token-12345') {
      decoded = { userId: 1, email: 'admin@tni.au.mil.id', role: 'admin' }
    } else if (token === 'demo-user-token-12345') {
      decoded = { userId: 2, email: 'demo@tni.au.mil.id', role: 'user' }
    } else {
      // Verify real JWT token
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'cyberaware-secret-key-2025') as any
      } catch (jwtError) {
        return res.status(401).json({ error: 'Token tidak valid' })
      }
    }

    // Parse form data
    const form = formidable({
      uploadDir: path.join(process.cwd(), 'public', 'uploads', 'profiles'),
      keepExtensions: true,
      maxFileSize: 5 * 1024 * 1024, // 5MB
      filter: ({ mimetype }) => {
        return mimetype?.startsWith('image/') || false
      }
    })

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'profiles')
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    const [fields, files] = await form.parse(req)
    const photoFile = Array.isArray(files.photo) ? files.photo[0] : files.photo

    if (!photoFile) {
      return res.status(400).json({ error: 'File foto tidak ditemukan' })
    }

    // Generate new filename
    const timestamp = Date.now()
    const extension = path.extname(photoFile.originalFilename || '')
    const newFilename = `profile-${decoded.userId}-${timestamp}${extension}`
    const newPath = path.join(uploadDir, newFilename)

    // Move file to new location
    fs.renameSync(photoFile.filepath, newPath)

    // Generate URL path
    const photoUrl = `/uploads/profiles/${newFilename}`

    // Update user in database
    const updatedUser = await prisma.user.update({
      where: { id: decoded.userId },
      data: {
        photoUrl: photoUrl
      }
    })

    // Remove old photo file if exists
    if (updatedUser.photoUrl && updatedUser.photoUrl !== photoUrl) {
      const oldPhotoPath = path.join(process.cwd(), 'public', updatedUser.photoUrl)
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath)
      }
    }

    res.status(200).json({ 
      message: 'Foto profil berhasil diupload',
      photoUrl: photoUrl
    })
  } catch (error) {
    console.error('Error uploading photo:', error)
    res.status(500).json({ error: 'Gagal mengupload foto' })
  }
}


