const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkKeamananPerangkat() {
  // Find course
  const course = await prisma.course.findFirst({
    where: {
      title: { contains: 'Keamanan Perangkat' }
    }
  });
  
  if (!course) {
    console.log('❌ Course not found');
    return;
  }
  
  console.log(`📚 Course: ${course.title} (ID: ${course.id})\n`);
  
  // Find quiz attempts
  const attempts = await prisma.quizAttempt.findMany({
    where: { courseId: course.id },
    include: {
      user: { select: { id: true, name: true } }
    },
    orderBy: { score: 'desc' }
  });
  
  console.log(`📝 Quiz Attempts: ${attempts.length}\n`);
  
  for (const attempt of attempts) {
    const pct = Math.round((attempt.score / attempt.totalQuestions) * 100);
    const status = pct >= 80 ? '✅' : '❌';
    
    console.log(`${status} User: ${attempt.user.name} (ID: ${attempt.userId})`);
    console.log(`   Score: ${attempt.score}/${attempt.totalQuestions} (${pct}%)`);
    console.log(`   isPerfectScore: ${attempt.isPerfectScore}`);
    console.log(`   Date: ${attempt.createdAt}`);
    
    // Check certificate
    const cert = await prisma.certificate.findFirst({
      where: {
        userId: attempt.userId,
        courseId: course.id
      }
    });
    
    if (cert) {
      console.log(`   Certificate: ✅ EXISTS (ID: ${cert.id})`);
    } else {
      console.log(`   Certificate: ❌ NOT FOUND`);
      if (pct >= 80) {
        console.log(`   🔧 SHOULD HAVE CERTIFICATE!`);
      }
    }
    console.log('');
  }
  
  await prisma.$disconnect();
}

checkKeamananPerangkat().catch(console.error);
