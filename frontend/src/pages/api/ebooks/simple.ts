// src/pages/api/ebooks/simple.ts - Temporary simple API
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'GET') {
    // Return sample data for now until Prisma issue is resolved
    const sampleEbooks = [
      {
        id: 1,
        title: 'Pengantar Cyber Security untuk TNI AU',
        description: 'Panduan dasar keamanan siber untuk personel TNI AU',
        author: 'Tim Cyber Security TNI AU',
        category: 'Cyber Security',
        fileName: 'cyber-security-basics.pdf',
        filePath: '/uploads/ebooks/cyber-security-basics.pdf',
        fileSize: 2048576,
        downloads: 156,
        createdAt: '2025-08-20T00:00:00Z',
        uploader: {
          name: 'Administrator CyberAware',
          rank: 'Administrator'
        }
      },
      {
        id: 2,
        title: 'Advanced Network Security',
        description: 'Keamanan jaringan tingkat lanjut untuk infrastruktur militer',
        author: 'Kolonel Cyber TNI AU',
        category: 'Network Security',
        fileName: 'advanced-network-security.pdf',
        filePath: '/uploads/ebooks/advanced-network-security.pdf',
        fileSize: 3145728,
        downloads: 89,
        createdAt: '2025-08-21T00:00:00Z',
        uploader: {
          name: 'Administrator CyberAware',
          rank: 'Administrator'
        }
      },
      {
        id: 3,
        title: 'Incident Response Procedures',
        description: 'Prosedur tanggap darurat cyber untuk operasi militer',
        author: 'Tim Response TNI AU',
        category: 'Incident Response',
        fileName: 'incident-response.pdf',
        filePath: '/uploads/ebooks/incident-response.pdf',
        fileSize: 1572864,
        downloads: 67,
        createdAt: '2025-08-22T00:00:00Z',
        uploader: {
          name: 'Administrator CyberAware',
          rank: 'Administrator'
        }
      }
    ]
    
    res.status(200).json(sampleEbooks)
  } else {
    res.status(405).json({ message: 'Method not allowed' })
  }
}
