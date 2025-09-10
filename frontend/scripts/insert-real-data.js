// Template untuk input data real courses
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Template data course real - ganti dengan data yang sebenarnya
const realCourses = [
  {
    title: "Cyber Security Awareness untuk TNI AU",
    description: "Pelatihan komprehensif tentang kesadaran keamanan siber untuk personel TNI AU",
    level: "Dasar",
    duration: "4 jam",
    chapters: [
      {
        title: "Pengenalan Cyber Security",
        content: "Pemahaman dasar tentang ancaman cyber dan pentingnya keamanan informasi",
        order: 1
      },
      {
        title: "Identifikasi Ancaman Cyber",
        content: "Cara mengenali berbagai jenis ancaman cyber seperti phishing, malware, dan social engineering",
        order: 2
      },
      {
        title: "Best Practices Keamanan",
        content: "Praktik terbaik dalam menjaga keamanan data dan sistem informasi",
        order: 3
      }
    ],
    quizzes: [
      {
        question: "Apa yang dimaksud dengan phishing?",
        answer: 1,
        options: [
          { text: "Teknik penipuan untuk mencuri informasi sensitif", order: 1 },
          { text: "Virus komputer", order: 2 },
          { text: "Firewall", order: 3 },
          { text: "Antivirus", order: 4 }
        ]
      }
    ]
  }
  // Tambahkan course lainnya sesuai kebutuhan
]

// Template data ebook real
const realEbooks = [
  {
    title: "Panduan Keamanan Siber TNI AU 2025",
    description: "Panduan lengkap keamanan siber untuk personel TNI AU",
    author: "Tim Cyber Defense TNI AU",
    category: "Cyber Security",
    fileName: "panduan-cyber-tni-au-2025.pdf",
    filePath: "/uploads/ebooks/panduan-cyber-tni-au-2025.pdf",
    fileSize: 2048000, // 2MB
    uploadedBy: 1, // Admin
    isPublished: true
  }
  // Tambahkan ebook lainnya
]

async function insertRealData() {
  console.log('📁 Memasukkan data real...')
  
  try {
    // Insert courses dengan chapters dan quizzes
    for (const courseData of realCourses) {
      const { chapters, quizzes, ...courseInfo } = courseData
      
      const course = await prisma.course.create({
        data: courseInfo
      })
      
      console.log(`✅ Course created: ${course.title}`)
      
      // Insert chapters
      for (const chapterData of chapters) {
        await prisma.chapter.create({
          data: {
            ...chapterData,
            courseId: course.id
          }
        })
      }
      
      // Insert quizzes dengan options
      for (const quizData of quizzes) {
        const { options, ...quizInfo } = quizData
        
        const quiz = await prisma.quiz.create({
          data: {
            ...quizInfo,
            courseId: course.id
          }
        })
        
        // Insert quiz options
        for (const optionData of options) {
          await prisma.quizOption.create({
            data: {
              ...optionData,
              quizId: quiz.id
            }
          })
        }
      }
    }
    
    // Insert ebooks
    for (const ebookData of realEbooks) {
      await prisma.ebook.create({
        data: ebookData
      })
      console.log(`✅ Ebook created: ${ebookData.title}`)
    }
    
    console.log('\n🎉 Data real berhasil dimasukkan!')
    
  } catch (error) {
    console.error('❌ Error inserting data:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Uncomment untuk menjalankan
// insertRealData()
