import { Course } from '../types';

export const cyberForensics: Course = {
  id: 3,
  title: 'Cyber Forensics',
  description: 'Investigasi digital dan analisis bukti cyber crime.',
  level: 'Lanjutan',
  duration: '6 jam',
  chapters: [
    {
      id: 'bab1',
      title: 'Pengantar Digital Forensics',
      content: 'Digital forensics adalah proses mengidentifikasi, mengekstrak, dan menganalisis bukti digital. Bidang ini sangat penting dalam investigasi cyber crime dan pemulihan data yang hilang atau rusak.',
      videoUrl: 'https://www.youtube.com/embed/7JZ_D3ELwOQ'
    },
    {
      id: 'bab2',
      title: 'Chain of Custody',
      content: 'Prosedur dokumentasi yang memastikan integritas bukti digital dari pengumpulan hingga persidangan. Chain of custody sangat penting untuk memastikan bukti dapat diterima di pengadilan.',
      videoUrl: 'https://www.youtube.com/embed/8JZ_D3ELwOQ'
    },
    {
      id: 'bab3',
      title: 'Tools dan Teknik',
      content: 'Penggunaan tools seperti EnCase, FTK, dan Autopsy untuk analisis forensik digital. Setiap tool memiliki kelebihan dan fungsi spesifik dalam proses investigasi digital.',
      videoUrl: 'https://www.youtube.com/embed/9JZ_D3ELwOQ'
    },
    {
      id: 'bab4',
      title: 'Mobile Forensics',
      content: 'Teknik khusus untuk investigasi perangkat mobile seperti smartphone dan tablet. Mobile forensics memerlukan pendekatan yang berbeda karena karakteristik unik perangkat mobile.',
      videoUrl: 'https://www.youtube.com/embed/10JZ_D3ELwOQ'
    },
    {
      id: 'bab5',
      title: 'Network Forensics',
      content: 'Analisis lalu lintas jaringan untuk mengidentifikasi aktivitas mencurigakan atau evidence cyber crime. Network forensics membantu memahami bagaimana serangan terjadi.',
      videoUrl: 'https://www.youtube.com/embed/11JZ_D3ELwOQ'
    }
  ],
  quiz: [
    {
      question: 'Apa itu digital forensics?',
      options: ['Mencari file', 'Analisis bukti digital', 'Backup data', 'Install software'],
      answer: 1
    },
    {
      question: 'Chain of custody penting untuk...',
      options: ['Mempercepat analisis', 'Memastikan integritas bukti', 'Mengurangi biaya', 'Mempermudah akses'],
      answer: 1
    },
    {
      question: 'Tool forensik yang populer adalah...',
      options: ['Microsoft Word', 'EnCase', 'Adobe Photoshop', 'Google Chrome'],
      answer: 1
    },
    {
      question: 'Prinsip utama dalam digital forensics?',
      options: ['Kecepatan', 'Integritas bukti', 'Biaya murah', 'Kemudahan akses'],
      answer: 1
    },
    {
      question: 'Mobile forensics berbeda karena...',
      options: ['Lebih mudah', 'Karakteristik unik perangkat', 'Tidak perlu izin', 'Selalu online'],
      answer: 1
    },
    {
      question: 'Network forensics menganalisis...',
      options: ['Hardware komputer', 'Lalu lintas jaringan', 'Software aplikasi', 'Database user'],
      answer: 1
    },
    {
      question: 'Bukti digital harus...',
      options: ['Diubah sebelum analisis', 'Dijaga integritasnya', 'Dihapus setelah selesai', 'Dibagikan ke publik'],
      answer: 1
    }
  ],
  createdAt: '2025-08-21'
};
