import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Placeholder for study sessions API
  if (req.method === 'GET') {
    res.status(200).json({ message: 'Study sessions API will be implemented soon' });
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}