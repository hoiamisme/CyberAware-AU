const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabase() {
  try {
    console.log('\n📊 Checking database contents...\n');
    
    // Count records in each table
    const userCount = await prisma.user.count();
    const courseCount = await prisma.course.count();
    const enrollmentCount = await prisma.enrollment.count();
    const certificateCount = await prisma.certificate.count();
    const studySessionCount = await prisma.studySession.count();
    const quizAttemptCount = await prisma.quizAttempt.count();
    
    console.log('📋 Database Statistics:');
    console.log(`  Users: ${userCount}`);
    console.log(`  Courses: ${courseCount}`);
    console.log(`  Enrollments: ${enrollmentCount}`);
    console.log(`  Certificates: ${certificateCount}`);
    console.log(`  Study Sessions: ${studySessionCount}`);
    console.log(`  Quiz Attempts: ${quizAttemptCount}`);
    
    if (userCount > 0) {
      console.log('\n👥 Users in database:');
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      });
      users.forEach(user => {
        console.log(`  - ID ${user.id}: ${user.name} (${user.email}) - ${user.role}`);
      });
    }
    
    if (courseCount > 0) {
      console.log('\n📚 Courses in database:');
      const courses = await prisma.course.findMany({
        select: {
          id: true,
          title: true,
          level: true
        }
      });
      courses.forEach(course => {
        console.log(`  - ID ${course.id}: ${course.title} (${course.level})`);
      });
    }
    
    if (userCount === 0) {
      console.log('\n⚠️  DATABASE KOSONG! Data hilang!');
    } else {
      console.log('\n✅ Database masih ada data!');
    }
    
  } catch (error) {
    console.error('❌ Error checking database:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();
