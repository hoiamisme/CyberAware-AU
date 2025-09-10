const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function addSampleEnrollments() {
  try {
    console.log('🔍 Checking existing data...')
    
    // Check users
    const users = await prisma.user.findMany()
    console.log('Users found:', users.length)
    users.forEach(user => {
      console.log(`- ID: ${user.id}, Email: ${user.email}, Name: ${user.name}`)
    })
    
    // Check courses
    const courses = await prisma.course.findMany()
    console.log('\nCourses found:', courses.length)
    courses.forEach(course => {
      console.log(`- ID: ${course.id}, Title: ${course.title}`)
    })
    
    // Check existing enrollments
    const enrollments = await prisma.enrollment.findMany({
      include: {
        user: true,
        course: true
      }
    })
    console.log('\nExisting enrollments:', enrollments.length)
    enrollments.forEach(enrollment => {
      console.log(`- User: ${enrollment.user.email} enrolled in: ${enrollment.course.title}`)
    })
    
    // Add sample enrollments if needed
    if (users.length > 0 && courses.length > 0) {
      console.log('\n📚 Adding sample enrollments...')
      
      const sampleEnrollments = [
        { userId: 2, courseId: 1 }, // Demo user enrolled in first course
        { userId: 2, courseId: 2 }, // Demo user enrolled in second course
      ]
      
      for (const enrollment of sampleEnrollments) {
        // Check if enrollment already exists
        const existing = await prisma.enrollment.findFirst({
          where: {
            userId: enrollment.userId,
            courseId: enrollment.courseId
          }
        })
        
        if (!existing) {
          try {
            await prisma.enrollment.create({
              data: {
                userId: enrollment.userId,
                courseId: enrollment.courseId,
                progress: Math.floor(Math.random() * 50), // Random progress 0-50%
                status: 'started'
              }
            })
            console.log(`✅ Created enrollment: User ${enrollment.userId} -> Course ${enrollment.courseId}`)
          } catch (error) {
            console.log(`❌ Failed to create enrollment: User ${enrollment.userId} -> Course ${enrollment.courseId}`, error.message)
          }
        } else {
          console.log(`⏭️  Enrollment already exists: User ${enrollment.userId} -> Course ${enrollment.courseId}`)
        }
      }
    }
    
    // Final check
    const finalEnrollments = await prisma.enrollment.findMany({
      include: {
        user: true,
        course: true
      }
    })
    console.log('\n📊 Final enrollment count:', finalEnrollments.length)
    
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

addSampleEnrollments()
