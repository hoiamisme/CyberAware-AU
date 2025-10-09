// src/pages/api/admin/queue/status.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { withAuth } from '../../../../lib/auth';
import { getQueueHealth } from '../../../../lib/queue';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  // Security headers
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Check if user is admin
  const user = (req as any).user;
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin only.' });
  }

  if (req.method === 'GET') {
    try {
      const health = await getQueueHealth();
      
      if (!health) {
        return res.status(500).json({ 
          error: 'Unable to get queue health status' 
        });
      }

      return res.status(200).json({
        status: 'success',
        data: health,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Queue status error:', error);
      return res.status(500).json({ 
        error: 'Internal server error' 
      });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method not allowed' });
  }
};

export default withAuth(handler);