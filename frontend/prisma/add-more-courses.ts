// Script untuk menambah 2 kursus lagi
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Menambah kursus tambahan...')

  // Course 5: Social Engineering
  const course5 = await prisma.course.create({
    data: {
      title: 'Social Engineering & Phishing Defense',
      description: 'Memahami teknik social engineering dan cara melindungi personel TNI AU dari serangan phishing',
      level: 'Menengah',
      duration: '6 jam',
      chapters: {
        create: [
          {
            title: 'Psikologi Social Engineering',
            content: 'Social engineering memanfaatkan psikologi manusia untuk mendapatkan akses atau informasi. Pelajari teknik manipulasi psikologis yang digunakan penyerang.',
            videoUrl: 'https://www.youtube.com/embed/13JZ_D3ELwOQ',
            order: 1
          },
          {
            title: 'Jenis-jenis Serangan Phishing',
            content: 'Phishing memiliki banyak variasi: email phishing, spear phishing, vishing, smishing. Pelajari cara mengidentifikasi setiap jenis serangan.',
            videoUrl: 'https://www.youtube.com/embed/14JZ_D3ELwOQ',
            order: 2
          }
        ]
      },
      quizzes: {
        create: [
          {
            question: 'Apa yang dimaksud dengan spear phishing?',
            answer: '1',
            QuizOption: {
              create: [
                { text: 'Phishing massal', order: 0 },
                { text: 'Phishing yang menargetkan individu tertentu', order: 1 },
                { text: 'Phishing melalui telepon', order: 2 },
                { text: 'Phishing melalui SMS', order: 3 }
              ]
            }
          }
        ]
      }
    }
  })

  // Course 6: Digital Forensics
  const course6 = await prisma.course.create({
    data: {
      title: 'Digital Forensics untuk TNI AU',
      description: 'Teknik investigasi digital untuk menganalisis kejadian keamanan cyber di lingkungan TNI AU',
      level: 'Lanjutan',
      duration: '10 jam',
      chapters: {
        create: [
          {
            title: 'Pengantar Digital Forensics',
            content: 'Digital forensics adalah proses mengumpulkan, menganalisis, dan menyajikan bukti digital. Modul ini menjelaskan metodologi standar dalam investigasi digital.',
            videoUrl: 'https://www.youtube.com/embed/15JZ_D3ELwOQ',
            order: 1
          },
          {
            title: 'Tools dan Teknik Forensik',
            content: 'Pelajari penggunaan tools forensik seperti Autopsy, Wireshark, dan Volatility untuk menganalisis hard drive, network traffic, dan memory dumps.',
            videoUrl: 'https://www.youtube.com/embed/16JZ_D3ELwOQ',
            order: 2
          },
          {
            title: 'Chain of Custody & Legal Issues',
            content: 'Memahami aspek legal dalam digital forensics, termasuk chain of custody, dokumentasi bukti, dan persyaratan hukum dalam investigasi cyber.',
            videoUrl: 'https://www.youtube.com/embed/17JZ_D3ELwOQ',
            order: 3
          }
        ]
      },
      quizzes: {
        create: [
          {
            question: 'Apa yang dimaksud dengan chain of custody?',
            answer: 2,
            options: {
              create: [
                { text: 'Rantai komando', order: 0 },
                { text: 'Prosedur keamanan', order: 1 },
                { text: 'Dokumentasi penanganan bukti digital', order: 2 },
                { text: 'Software forensik', order: 3 }
              ]
            }
          },
          {
            question: 'Tool mana yang digunakan untuk analisis network traffic?',
            answer: 1,
            options: {
              create: [
                { text: 'Autopsy', order: 0 },
                { text: 'Wireshark', order: 1 },
                { text: 'Microsoft Word', order: 2 },
                { text: 'Adobe Reader', order: 3 }
              ]
            }
          }
        ]
      }
    }
  })

  console.log('✅ Berhasil menambahkan 2 kursus baru!')
  console.log(`📚 Social Engineering ID: ${course5.id}`)
  console.log(`🔍 Digital Forensics ID: ${course6.id}`)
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
