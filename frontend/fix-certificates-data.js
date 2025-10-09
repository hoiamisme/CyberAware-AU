const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixPerfectScoreLogic() {
  console.log('🔧 Fixing isPerfectScore field for quiz attempts with score >= 80%...\n');
  
  try {
    // Get all quiz attempts
    const allAttempts = await prisma.quizAttempt.findMany();
    
    let updated = 0;
    let alreadyCorrect = 0;
    
    for (const attempt of allAttempts) {
      const percentage = (attempt.score / attempt.totalQuestions) * 100;
      const shouldBePerfect = percentage >= 80;
      
      if (shouldBePerfect && !attempt.isPerfectScore) {
        // Update to true
        await prisma.quizAttempt.update({
          where: { id: attempt.id },
          data: { isPerfectScore: true }
        });
        console.log(`✅ Updated Quiz Attempt #${attempt.id}: ${attempt.score}/${attempt.totalQuestions} (${Math.round(percentage)}%) -> isPerfectScore = true`);
        updated++;
      } else if (!shouldBePerfect && attempt.isPerfectScore) {
        // Update to false (edge case)
        await prisma.quizAttempt.update({
          where: { id: attempt.id },
          data: { isPerfectScore: false }
        });
        console.log(`⚠️ Fixed Quiz Attempt #${attempt.id}: ${attempt.score}/${attempt.totalQuestions} (${Math.round(percentage)}%) -> isPerfectScore = false`);
        updated++;
      } else {
        alreadyCorrect++;
      }
    }
    
    console.log(`\n📊 Summary:`);
    console.log(`   Total Quiz Attempts: ${allAttempts.length}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Already Correct: ${alreadyCorrect}`);
    
    // Now generate missing certificates
    console.log(`\n🎓 Generating missing certificates...\n`);
    
    const completedEnrollments = await prisma.enrollment.findMany({
      where: { progress: 100 },
      include: { course: true }
    });
    
    let certsCreated = 0;
    
    for (const enrollment of completedEnrollments) {
      // Check if certificate exists
      const existingCert = await prisma.certificate.findFirst({
        where: {
          userId: enrollment.userId,
          courseId: enrollment.courseId
        }
      });
      
      if (existingCert) continue;
      
      // Check best quiz attempt
      const bestAttempt = await prisma.quizAttempt.findFirst({
        where: {
          userId: enrollment.userId,
          courseId: enrollment.courseId,
          isPerfectScore: true // Now this should work!
        },
        orderBy: { score: 'desc' }
      });
      
      if (bestAttempt) {
        await prisma.certificate.create({
          data: {
            userId: enrollment.userId,
            courseId: enrollment.courseId,
            issuedAt: new Date()
          }
        });
        console.log(`🎓 Created certificate for User ${enrollment.userId}, Course: "${enrollment.course.title}"`);
        certsCreated++;
      }
    }
    
    console.log(`\n✅ Done! Created ${certsCreated} new certificates.`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixPerfectScoreLogic().catch(console.error);
