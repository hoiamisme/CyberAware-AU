// src/pages/api/ebooks/[id]/download.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../../lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query

  if (req.method === 'POST') {
    try {
      const prisma = await getPrismaClient()
      // Update download count
      const ebook = await prisma.ebook.update({
        where: { id: parseInt(id as string) },
        data: {
          downloads: {
            increment: 1
          }
        }
      })

      res.status(200).json({ message: 'Download count updated', downloads: ebook.downloads })
    } catch (error) {
      console.error('Download update error:', error)
      res.status(500).json({ error: 'Gagal update download count' })
    }
  } else {
    res.setHeader('Allow', ['POST'])
    res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}
