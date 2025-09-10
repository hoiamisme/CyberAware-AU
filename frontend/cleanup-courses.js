const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanupOldCourses() {
  try {
    console.log('🧹 Cleaning up old cybersecurity courses...');
    
    // Get all courses
    const courses = await prisma.course.findMany({
      select: { id: true, title: true }
    });
    
    console.log('Current courses:');
    courses.forEach(course => {
      console.log(`ID: ${course.id} - ${course.title}`);
    });
    
    // Delete the old cybersecurity course (ID 8) if it exists
    const oldCourse = await prisma.course.findFirst({
      where: { id: 8 }
    });
    
    if (oldCourse) {
      console.log(`\n🗑️ Deleting old course: ${oldCourse.title} (ID: ${oldCourse.id})`);
      
      // Delete related data first (due to foreign keys)
      await prisma.quizOption.deleteMany({
        where: { quiz: { courseId: oldCourse.id } }
      });
      
      await prisma.quiz.deleteMany({
        where: { courseId: oldCourse.id }
      });
      
      await prisma.chapter.deleteMany({
        where: { courseId: oldCourse.id }
      });
      
      await prisma.enrollment.deleteMany({
        where: { courseId: oldCourse.id }
      });
      
      await prisma.certificate.deleteMany({
        where: { courseId: oldCourse.id }
      });
      
      // Finally delete the course
      await prisma.course.delete({
        where: { id: oldCourse.id }
      });
      
      console.log('✅ Old course deleted successfully');
    } else {
      console.log('No old course found to delete');
    }
    
    console.log('\n🎉 Database cleanup completed!');
    console.log('✅ Current active course: Dasar-Dasar Keamanan Siber (ID: 10)');
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupOldCourses();
