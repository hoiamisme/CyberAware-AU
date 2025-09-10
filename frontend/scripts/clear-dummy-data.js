// Script untuk clear data dummy tapi pertahankan user login
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function clearDummyData() {
  console.log('🧹 Membersihkan data dummy...')
  
  try {
    // 1. Hapus semua certificates
    await prisma.certificate.deleteMany({})
    console.log('✅ Certificates cleared')
    
    // 2. Hapus semua enrollments
    await prisma.enrollment.deleteMany({})
    console.log('✅ Enrollments cleared')
    
    // 3. Hapus semua quiz options
    await prisma.quizOption.deleteMany({})
    console.log('✅ Quiz options cleared')
    
    // 4. Hapus semua quizzes
    await prisma.quiz.deleteMany({})
    console.log('✅ Quizzes cleared')
    
    // 5. Hapus semua chapters
    await prisma.chapter.deleteMany({})
    console.log('✅ Chapters cleared')
    
    // 6. Hapus semua courses
    await prisma.course.deleteMany({})
    console.log('✅ Courses cleared')
    
    // 7. Hapus semua ebooks
    await prisma.ebook.deleteMany({})
    console.log('✅ Ebooks cleared')
    
    // 8. JANGAN hapus users - pertahankan untuk login
    console.log('✅ Users preserved for login')
    
    console.log('\n🎉 Data dummy berhasil dibersihkan!')
    console.log('📌 User login tetap dipertahankan untuk akses admin & user')
    
    // Tampilkan users yang tersisa
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    })
    
    console.log('\n👥 Users yang tersisa:')
    users.forEach(user => {
      console.log(`   ${user.id}. ${user.name} (${user.email}) - ${user.role}`)
    })
    
  } catch (error) {
    console.error('❌ Error clearing data:', error)
  } finally {
    await prisma.$disconnect()
  }
}

clearDummyData()
