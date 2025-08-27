import { Course } from '../types';

export const ethicalHacking: Course = {
  id: 2,
  title: 'Ethical Hacking',
  description: 'Teknik hacking etis dan penetration testing untuk profesional.',
  level: 'Menengah',
  duration: '4 jam',
  chapters: [
    {
      id: 'bab1',
      title: 'Pengantar Ethical Hacking',
      content: 'Ethical hacking adalah praktik menggunakan teknik hacking untuk mengidentifikasi kerentanan sistem dengan izin. Para ethical hacker bekerja untuk menemukan celah keamanan sebelum penyerang jahat menemukannya.',
      videoUrl: 'https://www.youtube.com/embed/4kGvlESGvbs'
    },
    {
      id: 'bab2',
      title: 'Reconnaissance & Scanning',
      content: 'Tahap pengumpulan informasi dan pemindaian jaringan untuk mengidentifikasi target dan kerentanan. Proses ini meliputi passive reconnaissance, active reconnaissance, dan vulnerability scanning.',
      videoUrl: 'https://www.youtube.com/embed/5JZ_D3ELwOQ'
    },
    {
      id: 'bab3',
      title: 'Vulnerability Assessment',
      content: 'Proses identifikasi, klasifikasi, dan prioritas kerentanan dalam sistem komputer. Assessment ini membantu organisasi memahami risiko keamanan dan mengambil tindakan yang tepat.',
      videoUrl: 'https://www.youtube.com/embed/6JZ_D3ELwOQ'
    },
    {
      id: 'bab4',
      title: 'Penetration Testing',
      content: 'Simulasi serangan terhadap sistem untuk mengevaluasi keamanan. Pentest dilakukan secara terkontrol untuk mengidentifikasi kerentanan yang dapat dieksploitasi oleh penyerang.',
      videoUrl: 'https://www.youtube.com/embed/7JZ_D3ELwOQ'
    }
  ],
  quiz: [
    {
      question: 'Apa itu ethical hacking?',
      options: ['Hacking ilegal', 'Hacking dengan izin untuk keamanan', 'Mencuri data', 'Merusak sistem'],
      answer: 1
    },
    {
      question: 'Tahap pertama dalam ethical hacking?',
      options: ['Exploitation', 'Reconnaissance', 'Post-exploitation', 'Reporting'],
      answer: 1
    },
    {
      question: 'Vulnerability assessment bertujuan untuk...',
      options: ['Merusak sistem', 'Mengidentifikasi kerentanan', 'Mencuri password', 'Mematikan firewall'],
      answer: 1
    },
    {
      question: 'Apa perbedaan ethical hacker dan black hat hacker?',
      options: ['Tidak ada perbedaan', 'Ethical hacker bekerja dengan izin', 'Black hat lebih ahli', 'Ethical hacker lebih berbahaya'],
      answer: 1
    },
    {
      question: 'Tool yang umum digunakan untuk reconnaissance?',
      options: ['Microsoft Word', 'Nmap', 'Adobe Photoshop', 'VLC Media Player'],
      answer: 1
    },
    {
      question: 'Penetration testing sebaiknya dilakukan...',
      options: ['Tanpa izin', 'Dengan izin tertulis', 'Secara sembunyi-sembunyi', 'Hanya di malam hari'],
      answer: 1
    }
  ],
  createdAt: '2025-08-21'
};
