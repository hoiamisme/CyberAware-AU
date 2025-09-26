// Check all courses in database
const { PrismaClient } = require('@prisma/client');

async function checkAllCourses() {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL || 'file:./dev.db'
      }
    }
  });

  try {
    console.log('🔍 Checking all courses in database...');
    
    const courses = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        level: true,
        duration: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            chapters: true,
            quizzes: true,
            enrollments: true
          }
        }
      }
    });
    
    console.log(`📊 Found ${courses.length} courses:`);
    
    if (courses.length === 0) {
      console.log('❌ No courses found in database!');
      
      // Let's check if database is properly connected
      console.log('🔗 Testing database connection...');
      const result = await prisma.$queryRaw`SELECT name FROM sqlite_master WHERE type='table';`;
      console.log('📋 Tables in database:', result);
      
    } else {
      courses.forEach((course, index) => {
        console.log(`\n${index + 1}. Course ID: ${course.id}`);
        console.log(`   Title: ${course.title}`);
        console.log(`   Level: ${course.level}`);
        console.log(`   Duration: ${course.duration}`);
        console.log(`   Chapters: ${course._count.chapters}`);
        console.log(`   Quizzes: ${course._count.quizzes}`);
        console.log(`   Enrollments: ${course._count.enrollments}`);
        console.log(`   Created: ${course.createdAt.toLocaleDateString()}`);
      });
    }
    
  } catch (error) {
    console.error('💥 Error checking courses:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllCourses();