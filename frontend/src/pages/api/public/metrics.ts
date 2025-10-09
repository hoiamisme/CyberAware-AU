// src/pages/api/public/metrics.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { register } from '../../../lib/metrics';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Set Prometheus content type
    res.setHeader('Content-Type', register.contentType);
    
    // Get metrics data
    const metrics = await register.metrics();
    
    // Send metrics
    res.status(200).send(metrics);
  } catch (error) {
    console.error('Error generating metrics:', error);
    res.status(500).json({ message: 'Error generating metrics' });
  }
}