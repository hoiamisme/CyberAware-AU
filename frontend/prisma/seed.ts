// prisma/seed.ts - Script untuk menambah data dengan cepat
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Menambah kursus baru...')

  // Course 4: Pentest & Vulnerability Assessment
  const course4 = await prisma.course.create({
    data: {
      title: 'Pentest & Vulnerability Assessment',
      description: 'Kursus lanjutan untuk melakukan penetration testing dan vulnerability assessment pada sistem IT TNI AU',
      level: 'Lanjutan',
      duration: '8 jam',
      chapters: {
        create: [
          {
            title: 'Pengantar Penetration Testing',
            content: 'Penetration testing adalah metode untuk menguji keamanan sistem dengan cara mensimulasikan serangan cyber. Dalam modul ini, Anda akan mempelajari metodologi, tools, dan best practices dalam melakukan pentest yang aman dan efektif.',
            videoUrl: 'https://www.youtube.com/embed/10JZ_D3ELwOQ',
            order: 1
          },
          {
            title: 'Scanning & Enumeration',
            content: 'Tahap scanning dan enumeration adalah fase krusial dalam penetration testing. Anda akan belajar menggunakan tools seperti Nmap, Masscan, dan Burp Suite untuk mengidentifikasi target dan mengumpulkan informasi sistem.',
            videoUrl: 'https://www.youtube.com/embed/11JZ_D3ELwOQ',
            order: 2
          },
          {
            title: 'Exploitation & Post-Exploitation',
            content: 'Setelah menemukan vulnerability, tahap exploitation dimulai. Modul ini mengajarkan cara mengeksploitasi kerentanan dengan aman, mendapatkan akses, dan melakukan post-exploitation untuk assessment yang komprehensif.',
            videoUrl: 'https://www.youtube.com/embed/12JZ_D3ELwOQ',
            order: 3
          }
        ]
      },
      quizzes: {
        create: [
          {
            question: 'Apa tujuan utama penetration testing?',
            answer: 1,
            options: {
              create: [
                { text: 'Mencari kelemahan sistem', order: 0 },
                { text: 'Mengidentifikasi dan menguji kerentanan keamanan', order: 1 },
                { text: 'Merusak sistem target', order: 2 },
                { text: 'Menginstall malware', order: 3 }
              ]
            }
          },
          {
            question: 'Tool manakah yang paling umum digunakan untuk network scanning?',
            answer: 0,
            options: {
              create: [
                { text: 'Nmap', order: 0 },
                { text: 'Microsoft Word', order: 1 },
                { text: 'Google Chrome', order: 2 },
                { text: 'Adobe Photoshop', order: 3 }
              ]
            }
          },
          {
            question: 'Apa yang dimaksud dengan post-exploitation?',
            answer: 2,
            options: {
              create: [
                { text: 'Mematikan sistem', order: 0 },
                { text: 'Scanning network', order: 1 },
                { text: 'Aktivitas setelah berhasil masuk ke sistem', order: 2 },
                { text: 'Membuat laporan', order: 3 }
              ]
            }
          }
        ]
      }
    }
  })

  console.log('✅ Berhasil menambahkan kursus Pentest!')
  console.log(`📚 Course ID: ${course4.id}`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
