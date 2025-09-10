const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabase() {
  try {
    console.log('=== CHECKING DATABASE ===');
    
    // Check courses
    const courses = await prisma.course.findMany({
      include: {
        chapters: true,
        quizzes: true
      }
    });
    console.log(`\n📚 COURSES: ${courses.length} total`);
    courses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.title} (${course.chapters.length} chapters, ${course.quizzes.length} quizzes)`);
    });

    // Check quizzes
    const quizzes = await prisma.quiz.findMany({
      include: {
        course: {
          select: { title: true }
        },
        options: true
      }
    });
    console.log(`\n❓ QUIZZES: ${quizzes.length} total`);
    
    // Group quizzes by course
    const quizzesByCourse = {};
    quizzes.forEach(quiz => {
      const courseTitle = quiz.course?.title || 'Unknown';
      if (!quizzesByCourse[courseTitle]) {
        quizzesByCourse[courseTitle] = 0;
      }
      quizzesByCourse[courseTitle]++;
    });
    
    Object.entries(quizzesByCourse).forEach(([courseTitle, count]) => {
      console.log(`  - ${courseTitle}: ${count} quizzes`);
    });

    // Check users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });
    console.log(`\n👥 USERS: ${users.length} total`);
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email}) - ${user.role}`);
    });

    // Check ebooks
    const ebooks = await prisma.ebook.findMany({
      select: {
        id: true,
        title: true,
        category: true,
        fileName: true,
        author: true,
        fileSize: true
      }
    });
    console.log(`\n📖 EBOOKS: ${ebooks.length} total`);
    ebooks.forEach((ebook, index) => {
      console.log(`${index + 1}. ${ebook.title} by ${ebook.author || 'Unknown'} (${ebook.category}) - ${ebook.fileName}`);
    });

    console.log('\n=== DATABASE CHECK COMPLETE ===');
    
  } catch (error) {
    console.error('Database check failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();
