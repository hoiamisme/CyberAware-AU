// src/pages/api/admin/access-logs.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { getPrismaClient } from '../../../lib/prisma'

interface AccessLog {
  id: number
  ip: string
  userAgent: string
  path: string
  method: string
  timestamp: Date
  userId?: number
  userName?: string
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      // Get access logs (simulasi - bisa diganti dengan real logging)
      const logs = await getAccessLogs()
      
      return res.status(200).json({
        success: true,
        logs,
        summary: {
          totalRequests: logs.length,
          uniqueIPs: Array.from(new Set(logs.map(log => log.ip))).length,
          lastHour: logs.filter(log => 
            new Date().getTime() - new Date(log.timestamp).getTime() < 3600000
          ).length
        }
      })
    } catch (error) {
      return res.status(500).json({ error: 'Failed to fetch access logs' })
    }
  }

  if (req.method === 'POST') {
    try {
      const { ip, userAgent, path, method, userId } = req.body
      
      // Log akses baru
      await logAccess({ ip, userAgent, path, method, userId })
      
      return res.status(200).json({ success: true })
    } catch (error) {
      return res.status(500).json({ error: 'Failed to log access' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

// Simulasi database logging (bisa diganti dengan database real)
async function getAccessLogs(): Promise<AccessLog[]> {
  // Untuk demo, return data simulasi
  // Di production, bisa menggunakan database logging atau file logs
  const mockLogs: AccessLog[] = [
    {
      id: 1,
      ip: '192.168.101.160',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      path: '/login',
      method: 'GET',
      timestamp: new Date(),
      userId: 1,
      userName: 'Admin TNI AU'
    },
    {
      id: 2,
      ip: '192.168.101.150',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      path: '/dashboard',
      method: 'GET',
      timestamp: new Date(Date.now() - 300000), // 5 menit yang lalu
      userId: 2,
      userName: 'Demo User'
    }
  ]
  
  return mockLogs
}

async function logAccess(data: any) {
  // Implementasi logging ke database atau file
  console.log('Access logged:', data)
}

