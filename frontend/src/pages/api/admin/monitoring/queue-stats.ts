// src/pages/api/admin/monitoring/queue-stats.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { withAdminAuth, AuthenticatedRequest } from '@/lib/auth';
import { getQueueStats } from '@/lib/jobs/emailQueue';

export default withAdminAuth(async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const queueStats = await getQueueStats();
    
    res.status(200).json({
      success: true,
      data: queueStats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Queue stats API error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch queue statistics' 
    });
  }
});