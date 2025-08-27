import { Course } from '../types';

export const dasarKeamananJaringan: Course = {
  id: 1,
  title: 'Dasar Keamanan Jaringan',
  description: 'Belajar dasar keamanan jaringan dan firewall untuk pemula.',
  level: 'Pemula',
  duration: '2 jam',
  chapters: [
    {
      id: 'bab1',
      title: 'Pengantar Keamanan Jaringan',
      content: 'Keamanan jaringan adalah perlindungan terhadap data dan sistem dari ancaman digital seperti malware, phishing, dan serangan DDoS. Dalam era digital ini, keamanan jaringan menjadi sangat penting untuk melindungi informasi sensitif dan menjaga integritas sistem.',
      videoUrl: 'https://www.youtube.com/embed/1zT1gFQh3pA'
    },
    {
      id: 'bab2', 
      title: 'Jenis-jenis Ancaman',
      content: 'Ancaman jaringan meliputi virus, worm, trojan, ransomware, dan serangan man-in-the-middle. Setiap jenis ancaman memiliki karakteristik dan cara kerja yang berbeda, sehingga memerlukan strategi pertahanan yang spesifik.',
      videoUrl: 'https://www.youtube.com/embed/2Vv-BfVoq4g'
    },
    {
      id: 'bab3',
      title: 'Firewall dan Proteksi',
      content: 'Firewall adalah perangkat yang memfilter lalu lintas jaringan berdasarkan aturan keamanan yang telah ditetapkan. Firewall dapat berupa hardware atau software yang berfungsi sebagai barrier antara jaringan internal dan eksternal.',
      videoUrl: 'https://www.youtube.com/embed/3JZ_D3ELwOQ'
    }
  ],
  quiz: [
    {
      question: 'Apa fungsi utama firewall?',
      options: ['Menyimpan data', 'Memfilter lalu lintas jaringan', 'Menghapus virus', 'Mengelola user'],
      answer: 1
    },
    {
      question: 'Ancaman umum di jaringan adalah...',
      options: ['Phishing', 'Backup', 'Update', 'Installasi'],
      answer: 0
    },
    {
      question: 'Keamanan jaringan bertujuan untuk...',
      options: ['Meningkatkan kecepatan', 'Melindungi data', 'Menambah user', 'Mengurangi biaya'],
      answer: 1
    },
    {
      question: 'Apa itu malware?',
      options: ['Software yang baik', 'Software berbahaya', 'Antivirus', 'Sistem operasi'],
      answer: 1
    },
    {
      question: 'DDoS adalah singkatan dari...',
      options: ['Data Denial of Service', 'Distributed Denial of Service', 'Direct Denial of Service', 'Digital Denial of Service'],
      answer: 1
    }
  ],
  createdAt: '2025-08-21'
};
