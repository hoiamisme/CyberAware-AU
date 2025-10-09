const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkCerts() {
  const enrollments = await prisma.enrollment.findMany({
    where: { progress: 100 },
    include: { course: true }
  });
  
  const certs = await prisma.certificate.findMany();
  
  console.log('Completed Enrollments:', enrollments.length);
  console.log('Certificates:', certs.length);
  console.log('\n=== Enrollments WITHOUT certificates ===\n');
  
  for (const e of enrollments) {
    const hasCert = certs.find(c => c.userId === e.userId && c.courseId === e.courseId);
    if (!hasCert) {
      const attempts = await prisma.quizAttempt.findMany({
        where: { userId: e.userId, courseId: e.courseId },
        orderBy: { score: 'desc' }
      });
      const best = attempts[0];
      
      console.log(`❌ Course ${e.courseId}: "${e.course.title}"`);
      console.log(`   User ID: ${e.userId}`);
      if (best) {
        const pct = Math.round((best.score / best.totalQuestions) * 100);
        console.log(`   Quiz: ${best.score}/${best.totalQuestions} (${pct}%), isPerfect: ${best.isPerfectScore}`);
        if (pct >= 80) {
          console.log(`   🔧 SHOULD CREATE CERTIFICATE!`);
        } else {
          console.log(`   ℹ️ Score too low (< 80%)`);
        }
      } else {
        console.log('   ⚠️ NO QUIZ ATTEMPT FOUND');
      }
      console.log('');
    }
  }
  
  await prisma.$disconnect();
}

checkCerts().catch(console.error);
