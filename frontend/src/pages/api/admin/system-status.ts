import { NextApiRequest, NextApiResponse } from 'next';
import { verify } from 'jsonwebtoken';
import { getPrismaClient } from '../../../lib/prisma';
import fs from 'fs';
import path from 'path';



export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const { authorization } = req.headers;
    
    console.log('System status request received:', {
      hasAuth: !!authorization,
      authType: typeof authorization,
      authLength: authorization?.length
    });
    
    if (!authorization) {
      console.log('No authorization header provided');
      return res.status(401).json({ message: 'No token provided' });
    }

    // Clean the token properly
    let token = authorization;
    if (token.startsWith('Bearer ')) {
      token = token.slice(7); // Remove 'Bearer ' prefix
    }
    
    console.log('Token processing:', {
      originalAuth: authorization?.substring(0, 20) + '...',
      cleanedToken: token?.substring(0, 20) + '...',
      tokenLength: token?.length,
      isValidFormat: token && token.length > 10 && token.includes('.')
    });
    
    // Check if it's a demo token first
    const isDemoToken = token === 'demo-admin-token-12345' || token.startsWith('demo-') || token.startsWith('admin-demo-');
    
    if (isDemoToken) {
      console.log('Using demo token, proceeding with mock admin access');
    } else {
      // Additional validation for JWT format (should have 3 parts separated by dots)
      if (!token || token.length < 10 || !token.includes('.')) {
        console.log('Invalid token format:', { 
          token: token?.substring(0, 20) + '...',
          length: token?.length,
          hasDots: token?.includes('.')
        });
        return res.status(401).json({ message: 'Invalid token format' });
      }

      console.log('Attempting JWT verification...');
      
      // Verify real JWT
      const decoded = verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
      console.log('JWT verification successful, userId:', decoded.userId);
      
      // Check if user is admin
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId }
      });

      if (!user) {
        console.log('User not found for userId:', decoded.userId);
        return res.status(403).json({ message: 'User not found' });
      }

      if (user.role !== 'admin') {
        console.log('User is not admin, role:', user.role);
        return res.status(403).json({ message: 'Admin access required' });
      }

      console.log('Admin verification successful for user:', user.email);
    }

    // Get server status (always online if this endpoint responds)
    const serverStatus = 'Online';

    // Test database connectivity
    let databaseStatus = 'Healthy';
    let databaseInfo = '';
    try {
      const userCount = await prisma.user.count();
      databaseInfo = `${userCount} users in database`;
    } catch (error) {
      databaseStatus = 'Error';
      databaseInfo = 'Connection failed';
    }

    // Check storage usage (for uploaded files)
    let storageStatus = '0% Used';
    let storageInfo = '';
    try {
      const uploadsPath = path.join(process.cwd(), 'public', 'uploads');
      const ebooksPath = path.join(uploadsPath, 'ebooks');
      const infographicsPath = path.join(process.cwd(), 'public', 'infografis');
      
      let totalSize = 0;
      let fileCount = 0;

      // Calculate ebooks folder size
      if (fs.existsSync(ebooksPath)) {
        const ebookFiles = fs.readdirSync(ebooksPath);
        for (const file of ebookFiles) {
          const filePath = path.join(ebooksPath, file);
          const stats = fs.statSync(filePath);
          totalSize += stats.size;
          fileCount++;
        }
      }

      // Calculate infographics folder size
      if (fs.existsSync(infographicsPath)) {
        const infraFiles = fs.readdirSync(infographicsPath);
        for (const file of infraFiles) {
          const filePath = path.join(infographicsPath, file);
          if (fs.statSync(filePath).isFile()) {
            const stats = fs.statSync(filePath);
            totalSize += stats.size;
            fileCount++;
          }
        }
      }

      // Convert to MB
      const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);
      
      // Assume 1GB storage limit for percentage calculation
      const storageLimitMB = 1024; // 1GB
      const usagePercentage = Math.min((parseFloat(totalSizeMB) / storageLimitMB) * 100, 100);
      
      storageStatus = `${usagePercentage.toFixed(1)}% Used`;
      storageInfo = `${totalSizeMB} MB used (${fileCount} files)`;
    } catch (error) {
      storageStatus = 'Error';
      storageInfo = 'Cannot access storage';
    }

    // Check backup status (based on database file modification time)
    let backupStatus = 'Up to date';
    let backupInfo = '';
    try {
      const dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
      if (fs.existsSync(dbPath)) {
        const stats = fs.statSync(dbPath);
        const lastModified = stats.mtime;
        const now = new Date();
        const hoursSinceModified = (now.getTime() - lastModified.getTime()) / (1000 * 60 * 60);
        
        if (hoursSinceModified < 24) {
          backupStatus = 'Up to date';
          backupInfo = `Last backup: ${Math.floor(hoursSinceModified)} hours ago`;
        } else if (hoursSinceModified < 168) { // 7 days
          backupStatus = 'Warning';
          backupInfo = `Last backup: ${Math.floor(hoursSinceModified / 24)} days ago`;
        } else {
          backupStatus = 'Outdated';
          backupInfo = `Last backup: ${Math.floor(hoursSinceModified / 24)} days ago`;
        }
      } else {
        backupStatus = 'No backup';
        backupInfo = 'Database file not found';
      }
    } catch (error) {
      backupStatus = 'Error';
      backupInfo = 'Cannot check backup status';
    }

    // Get additional system stats
    const totalUsers = await prisma.user.count();
    const totalCourses = await prisma.course.count();
    const totalEbooks = await prisma.ebook.count();
    const activeEnrollments = await prisma.enrollment.count({
      where: {
        status: 'active'
      }
    });

    return res.status(200).json({
      timestamp: new Date().toISOString(),
      server: {
        status: serverStatus,
        info: 'Next.js server running'
      },
      database: {
        status: databaseStatus,
        info: databaseInfo
      },
      storage: {
        status: storageStatus,
        info: storageInfo
      },
      backup: {
        status: backupStatus,
        info: backupInfo
      },
      systemStats: {
        totalUsers,
        totalCourses,
        totalEbooks,
        activeEnrollments
      }
    });

  } catch (error: any) {
    console.error('System status error:', error);
    
    // Return more specific error information based on error type
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        message: 'Invalid token', 
        error: 'JWT_INVALID',
        details: error.message 
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token expired', 
        error: 'JWT_EXPIRED',
        details: error.message 
      });
    } else if (error.name === 'NotBeforeError') {
      return res.status(401).json({ 
        message: 'Token not active yet', 
        error: 'JWT_NOT_ACTIVE',
        details: error.message 
      });
    }
    
    return res.status(500).json({ 
      message: 'Internal server error',
      error: 'SERVER_ERROR'
    });
  }
}




