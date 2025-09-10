const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function removeDuplicate() {
  try {
    console.log('🧹 Removing duplicate course...');
    
    // Delete course ID 9 (the incomplete one)
    const duplicateCourse = await prisma.course.findFirst({
      where: { id: 9 }
    });
    
    if (duplicateCourse) {
      console.log(`🗑️ Deleting duplicate: ${duplicateCourse.title} (ID: 9)`);
      
      // Delete related data first
      await prisma.quizOption.deleteMany({
        where: { quiz: { courseId: 9 } }
      });
      
      await prisma.quiz.deleteMany({
        where: { courseId: 9 }
      });
      
      await prisma.chapter.deleteMany({
        where: { courseId: 9 }
      });
      
      await prisma.enrollment.deleteMany({
        where: { courseId: 9 }
      });
      
      await prisma.certificate.deleteMany({
        where: { courseId: 9 }
      });
      
      await prisma.course.delete({
        where: { id: 9 }
      });
      
      console.log('✅ Duplicate removed');
    }
    
    // Verify final state
    const finalCourses = await prisma.course.findMany({
      select: { id: true, title: true }
    });
    
    console.log('\n📚 Final courses in database:');
    finalCourses.forEach(course => {
      console.log(`✅ ID: ${course.id} - ${course.title}`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

removeDuplicate();
