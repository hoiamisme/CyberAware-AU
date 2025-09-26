// src/pages/api/admin/ebooks/upload.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../../lib/prisma'
import { withAuth } from '../../../../lib/auth'
import formidable from 'formidable'
import fs from 'fs'
import path from 'path'

export const config = {
  api: {
    bodyParser: false
  }
}

export default withAuth(async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  // Check if user is admin
  const user = (req as any).user
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' })
  }

  console.log('User from auth:', user) // Debug log

  try {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'ebooks')
    
    // Ensure upload directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    const form = formidable({
      uploadDir,
      keepExtensions: true,
      maxFileSize: 50 * 1024 * 1024, // 50MB
      filter: ({ mimetype }) => {
        return mimetype === 'application/pdf'
      }
    })

    const [fields, files] = await form.parse(req)
    
    const title = Array.isArray(fields.title) ? fields.title[0] : fields.title
    const description = Array.isArray(fields.description) ? fields.description[0] : fields.description
    const author = Array.isArray(fields.author) ? fields.author[0] : fields.author
    const category = Array.isArray(fields.category) ? fields.category[0] : fields.category
    const uploadedBy = Array.isArray(fields.uploadedBy) ? fields.uploadedBy[0] : fields.uploadedBy

    if (!title || !files.file) {
      return res.status(400).json({ message: 'Title dan file harus diisi' })
    }

    const file = Array.isArray(files.file) ? files.file[0] : files.file
    
    if (!file) {
      return res.status(400).json({ message: 'File tidak ditemukan' })
    }

    // Generate unique filename
    const originalName = file.originalFilename || 'ebook.pdf'
    const fileExtension = path.extname(originalName)
    const timestamp = Date.now()
    const safeName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_')
    const newFileName = `${timestamp}_${safeName}`
    const newFilePath = path.join(uploadDir, newFileName)

    // Move file to final location
    fs.renameSync(file.filepath, newFilePath)

    // Save to database
    console.log('Creating ebook with uploadedBy:', user.id) // Debug log
    
    const prisma = await getPrismaClient();
    const ebook = await prisma.ebook.create({
      data: {
        title: title || '',
        description: description || '',
        author: author || '',
        category: category || 'Cyber Security',
        fileName: newFileName,
        filePath: `/uploads/ebooks/${newFileName}`,
        fileSize: file.size || 0,
        uploadedBy: user.id || 1, // Fallback to admin user ID if undefined
        isPublished: true
      },
      include: {
        uploader: {
          select: {
            name: true,
            rank: true
          }
        }
      }
    })

    res.status(201).json(ebook)
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ message: 'Gagal upload file' })
  }
})

