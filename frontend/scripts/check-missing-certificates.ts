// Script to check which completed courses are missing certificates
// Run with: npx ts-node scripts/check-missing-certificates.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkMissingCertificates() {
  console.log('🔍 Checking for missing certificates...\n');

  try {
    // Find all completed enrollments
    const completedEnrollments = await prisma.enrollment.findMany({
      where: {
        progress: 100,
        status: 'completed'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        course: {
          select: {
            id: true,
            title: true
          }
        }
      }
    });

    console.log(`📊 Found ${completedEnrollments.length} completed enrollments\n`);

    for (const enrollment of completedEnrollments) {
      // Check if certificate exists
      const certificate = await prisma.certificate.findFirst({
        where: {
          userId: enrollment.userId,
          courseId: enrollment.courseId
        }
      });

      // Check best quiz attempt
      const bestAttempt = await prisma.quizAttempt.findFirst({
        where: {
          userId: enrollment.userId,
          courseId: enrollment.courseId
        },
        orderBy: {
          score: 'desc'
        }
      });

      const status = certificate ? '✅ HAS CERT' : '❌ NO CERT';
      const quizInfo = bestAttempt 
        ? `Score: ${bestAttempt.score}/${bestAttempt.totalQuestions} (${Math.round(bestAttempt.score/bestAttempt.totalQuestions*100)}%), Perfect: ${bestAttempt.isPerfectScore}`
        : '⚠️ NO QUIZ ATTEMPT';

      console.log(`${status} | User: ${enrollment.user.name} | Course: ${enrollment.course.title}`);
      console.log(`         | ${quizInfo}`);
      
      // Determine if should have certificate
      if (!certificate && bestAttempt) {
        const percentage = (bestAttempt.score / bestAttempt.totalQuestions) * 100;
        if (percentage >= 80) {
          console.log(`         | 🔧 SHOULD CREATE CERTIFICATE! (Score ${Math.round(percentage)}% >= 80%)`);
        } else {
          console.log(`         | ℹ️ Score too low (${Math.round(percentage)}% < 80%)`);
        }
      }
      console.log('');
    }

    // Summary
    const certificatesCount = await prisma.certificate.count();
    console.log(`\n📈 Summary:`);
    console.log(`   Total Completed Enrollments: ${completedEnrollments.length}`);
    console.log(`   Total Certificates: ${certificatesCount}`);
    console.log(`   Missing Certificates: ${completedEnrollments.length - certificatesCount}`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkMissingCertificates();
