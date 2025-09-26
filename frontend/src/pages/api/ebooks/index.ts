// src/pages/api/ebooks/index.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'



// Fallback data e-book cyber security untuk TNI AU
const fallbackEbooks = [
  {
    id: 1,
    title: 'Cyber Security Fundamentals untuk TNI AU',
    description: 'Panduan komprehensif keamanan siber untuk personel TNI AU. Mencakup dasar-dasar cyber security, threat landscape, dan best practices untuk melindungi aset digital militer.',
    author: 'Letkol Tek Bambang Cyber',
    category: 'Cyber Security Basics',
    fileName: 'cyber-security-fundamentals-tni-au.pdf',
    filePath: '/uploads/ebooks/cyber-security-fundamentals-tni-au.pdf',
    fileSize: 5242880, // 5MB
    downloads: 342,
    createdAt: '2025-08-20T00:00:00Z',
    uploader: {
      name: 'Administrator CyberAware',
      rank: 'Administrator'
    }
  },
  {
    id: 2,
    title: 'Advanced Network Security for Military Operations',
    description: 'Keamanan jaringan tingkat lanjut untuk operasi militer. Membahas secure networking, VPN implementation, network monitoring, dan incident response di lingkungan militer.',
    author: 'Mayor Tek Indra Network',
    category: 'Network Security',
    fileName: 'advanced-network-security-military.pdf',
    filePath: '/uploads/ebooks/advanced-network-security-military.pdf',
    fileSize: 7340032, // 7MB
    downloads: 198,
    createdAt: '2025-08-21T00:00:00Z',
    uploader: {
      name: 'Administrator CyberAware',
      rank: 'Administrator'
    }
  },
  {
    id: 3,
    title: 'Cyber Threat Intelligence & Analysis',
    description: 'Panduan analisis ancaman cyber dan intelligence gathering. Mencakup threat hunting, malware analysis, dan cyber threat landscape untuk sektor pertahanan.',
    author: 'Kapten Tek Sari Intelligence',
    category: 'Threat Intelligence',
    fileName: 'cyber-threat-intelligence-analysis.pdf',
    filePath: '/uploads/ebooks/cyber-threat-intelligence-analysis.pdf',
    fileSize: 4194304, // 4MB
    downloads: 156,
    createdAt: '2025-08-22T00:00:00Z',
    uploader: {
      name: 'Administrator CyberAware',
      rank: 'Administrator'
    }
  },
  {
    id: 4,
    title: 'Incident Response Procedures TNI AU',
    description: 'Standard Operating Procedures untuk incident response cyber di lingkungan TNI AU. Mencakup escalation matrix, forensic procedures, dan recovery protocols.',
    author: 'Tim Cyber Response TNI AU',
    category: 'Incident Response',
    fileName: 'incident-response-procedures-tni-au.pdf',
    filePath: '/uploads/ebooks/incident-response-procedures-tni-au.pdf',
    fileSize: 3145728, // 3MB
    downloads: 234,
    createdAt: '2025-08-19T00:00:00Z',
    uploader: {
      name: 'Administrator CyberAware',
      rank: 'Administrator'
    }
  },
  {
    id: 5,
    title: 'Secure Communication Protocols',
    description: 'Protokol komunikasi aman untuk operasi militer. Membahas encryption standards, secure messaging, dan communication security dalam operasi tempur.',
    author: 'Kolonel Tek Ahmad Kripto',
    category: 'Cryptography',
    fileName: 'secure-communication-protocols.pdf',
    filePath: '/uploads/ebooks/secure-communication-protocols.pdf',
    fileSize: 6291456, // 6MB
    downloads: 287,
    createdAt: '2025-08-18T00:00:00Z',
    uploader: {
      name: 'Administrator CyberAware',
      rank: 'Administrator'
    }
  },
  {
    id: 6,
    title: 'Mobile Device Security untuk Personel TNI AU',
    description: 'Keamanan perangkat mobile untuk personel TNI AU. Mencakup mobile threat landscape, secure mobile applications, dan BYOD security policies.',
    author: 'Letda Tek Rina Mobile',
    category: 'Mobile Security',
    fileName: 'mobile-device-security-tni-au.pdf',
    filePath: '/uploads/ebooks/mobile-device-security-tni-au.pdf',
    fileSize: 2621440, // 2.5MB
    downloads: 178,
    createdAt: '2025-08-17T00:00:00Z',
    uploader: {
      name: 'Administrator CyberAware',
      rank: 'Administrator'
    }
  },
  {
    id: 7,
    title: 'Cloud Security for Defense Systems',
    description: 'Keamanan cloud computing untuk sistem pertahanan. Membahas cloud architecture security, data protection, dan compliance requirements untuk sektor militer.',
    author: 'Mayor Tek Budi Cloud',
    category: 'Cloud Security',
    fileName: 'cloud-security-defense-systems.pdf',
    filePath: '/uploads/ebooks/cloud-security-defense-systems.pdf',
    fileSize: 5767168, // 5.5MB
    downloads: 145,
    createdAt: '2025-08-16T00:00:00Z',
    uploader: {
      name: 'Administrator CyberAware',
      rank: 'Administrator'
    }
  },
  {
    id: 8,
    title: 'Social Engineering Awareness & Prevention',
    description: 'Kesadaran dan pencegahan social engineering untuk personel militer. Mencakup teknik manipulasi, phishing awareness, dan human factor security.',
    author: 'Kapten Psikologi Dewi Sosial',
    category: 'Social Engineering',
    fileName: 'social-engineering-awareness-prevention.pdf',
    filePath: '/uploads/ebooks/social-engineering-awareness-prevention.pdf',
    fileSize: 3670016, // 3.5MB
    downloads: 298,
    createdAt: '2025-08-15T00:00:00Z',
    uploader: {
      name: 'Administrator CyberAware',
      rank: 'Administrator'
    }
  }
]

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Security headers
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  
  try {
    if (req.method === 'GET') {
      console.log('Fetching published ebooks...')
      
      try {
        // Try to get ebooks from database
        const prisma = await getPrismaClient();
        const ebooks = await prisma.ebook.findMany({
          where: {
            isPublished: true
          },
          include: {
            uploader: {
              select: {
                name: true,
                rank: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        })
        
        console.log('Found ebooks from DB:', ebooks.length)
        res.status(200).json(ebooks)
      } catch (dbError) {
        // If database error, return fallback data
        console.log('Database error, using fallback data:', dbError)
        res.status(200).json(fallbackEbooks)
      }
    } else if (req.method === 'POST') {
      // Create new ebook (for admin/upload)
      const { title, description, author, category, fileName, filePath, fileSize, uploadedBy } = req.body
      
      if (!title || !fileName || !filePath || !uploadedBy) {
        return res.status(400).json({ message: 'Title, fileName, filePath, dan uploadedBy harus diisi' })
      }
      
      const prisma = await getPrismaClient();
      const newEbook = await prisma.ebook.create({
        data: {
          title,
          description: description || '',
          author: author || '',
          category: category || 'Cyber Security',
          fileName,
          filePath,
          fileSize: parseInt(fileSize) || 0,
          uploadedBy: parseInt(uploadedBy),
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
      
      res.status(201).json(newEbook)
    } else {
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('EBooks API error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}


