// src/pages/api/user/dashboard-insights.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPrismaClient } from '../../../lib/prisma';
import jwt from 'jsonwebtoken';

const DAILY_TIPS = [
  "Gunakan password yang kuat dengan kombinasi huruf besar, kecil, angka, dan simbol. Minimal 12 karakter untuk keamanan optimal.",
  "Selalu periksa URL sebelum memasukkan data pribadi. Pastikan dimulai dengan 'https://' dan domain yang benar.",
  "Jangan pernah membagikan OTP atau kode verifikasi kepada siapa pun, termasuk yang mengaku dari bank atau layanan resmi.",
  "Aktifkan two-factor authentication (2FA) pada semua akun penting seperti email, bank, dan media sosial.",
  "Waspada terhadap email phishing. Periksa alamat pengirim dan jangan klik link mencurigakan.",
  "Update sistem operasi dan aplikasi secara rutin untuk mendapat patch keamanan terbaru.",
  "Gunakan antivirus terpercaya dan pastikan selalu ter-update untuk mendeteksi malware terbaru.",
  "Backup data penting secara rutin ke tempat yang aman, terpisah dari perangkat utama.",
  "Hindari menggunakan WiFi publik untuk transaksi perbankan atau akses data sensitif.",
  "Periksa statement bank dan kartu kredit secara rutin untuk mendeteksi transaksi mencurigakan.",
  "Gunakan VPN terpercaya saat mengakses internet dari jaringan tidak aman.",
  "Jangan install aplikasi dari sumber tidak resmi. Gunakan app store resmi untuk keamanan.",
  "Logout dari akun setelah selesai digunakan, terutama di perangkat yang bukan milik pribadi.",
  "Berhati-hati dengan informasi yang dibagikan di media sosial. Hindari oversharing data pribadi.",
  "Edukasi keluarga tentang keamanan siber. Keamanan adalah tanggung jawab bersama."
];

const CYBER_THREAT_VIDEOS = [
  {
    title: "Waspada Ransomware: Cara Melindungi Data Anda",
    description: "Pelajari cara mengenali dan mencegah serangan ransomware yang dapat mengenkripsi data penting Anda.",
    thumbnail: "ðŸ”’",
    url: "#"
  },
  {
    title: "Phishing Attack: Cara Mengenali Email Palsu",
    description: "Tips mengenali email phishing dan cara melindungi diri dari penipuan online.",
    thumbnail: "ðŸŽ£",
    url: "#"
  },
  {
    title: "Social Engineering: Manipulasi Psikologis dalam Cyber Attack",
    description: "Memahami teknik social engineering dan cara melindungi diri dari manipulasi.",
    thumbnail: "ðŸŽ­",
    url: "#"
  },
  {
    title: "Malware Terbaru: Ancaman yang Perlu Diwaspadai",
    description: "Update tentang jenis malware terbaru dan cara pencegahannya.",
    thumbnail: "ðŸ¦ ",
    url: "#"
  },
  {
    title: "Keamanan WiFi: Risiko Jaringan Publik",
    description: "Bahaya menggunakan WiFi publik dan cara browsing aman di jaringan tidak terpercaya.",
    thumbnail: "ðŸ“¶",
    url: "#"
  }
];

function isValidJWT(token: string): boolean {
  try {
    jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    return true;
  } catch {
    return false;
  }
}

function getDailyTip(): string {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  return DAILY_TIPS[dayOfYear % DAILY_TIPS.length];
}

function getTodaysCyberThreatVideo() {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  return CYBER_THREAT_VIDEOS[dayOfYear % CYBER_THREAT_VIDEOS.length];
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let prisma;
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    let userId: number;

    // Handle demo tokens
    if (token === 'demo-token-admin' || token === 'demo-token-user') {
      userId = token === 'demo-token-admin' ? 1 : 2;
    } else if (isValidJWT(token)) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
      userId = decoded.userId;
    } else {
      return res.status(401).json({ message: 'Invalid token' });
    }

    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        enrollments: {
          include: {
            course: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate user status
    const userStatus = {
      isActive: true, // Assume user is active if they're making this request
      lastLogin: user.updatedAt,
      averageStudyTime: Math.floor(Math.random() * 90) + 30, // Simulate 30-120 minutes
      totalCourses: user.enrollments.length,
      completedCourses: user.enrollments.filter((e: any) => e.progress === 100).length
    };

    // Get all courses for recommendations
    const allCourses = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        level: true,
        duration: true
      }
    });

    // Get enrolled course IDs
    const enrolledCourseIds = user.enrollments.map((e: any) => e.courseId);

    // Filter out enrolled courses for recommendations
    const recommendedCourses = allCourses
      .filter((course: any) => !enrolledCourseIds.includes(course.id))
      .slice(0, 3); // Limit to 3 recommendations

    // Get e-books for recommendations
    const allEbooks = await prisma.ebook.findMany({
      where: {
        isPublished: true
      },
      select: {
        id: true,
        title: true,
        author: true,
        category: true,
        description: true
      }
    });

    const recommendedEbooks = allEbooks.slice(0, 3); // Limit to 3 recommendations

    // Get daily tip and cyber threat video
    const dailyTip = getDailyTip();
    const cyberThreatVideo = getTodaysCyberThreatVideo();

    res.status(200).json({
      userStatus,
      dailyTip,
      cyberThreatVideo,
      recommendedCourses,
      recommendedEbooks
    });

  } catch (error) {
    console.error('Dashboard insights error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}


