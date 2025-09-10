// check-quiz-data.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkQuizData() {
  try {
    console.log('=== CHECKING QUIZ DATA ===');
    
    // Check Quiz count
    const quizCount = await prisma.quiz.count();
    console.log(`Total Quiz: ${quizCount}`);
    
    // Check QuizOption count  
    const optionCount = await prisma.quizOption.count();
    console.log(`Total QuizOption: ${optionCount}`);
    
    // Get all quizzes with options
    const quizzes = await prisma.quiz.findMany({
      include: {
        course: {
          select: {
            id: true,
            title: true
          }
        },
        options: true
      }
    });
    
    console.log('\n=== QUIZ DETAILS ===');
    quizzes.forEach((quiz, index) => {
      console.log(`\n${index + 1}. Quiz ID: ${quiz.id}`);
      console.log(`   Question: ${quiz.question}`);
      console.log(`   Course: ${quiz.course.title}`);
      console.log(`   Answer Index: ${quiz.answer}`);
      console.log(`   Options:`);
      quiz.options.forEach((option, optIndex) => {
        console.log(`     ${optIndex + 1}. ${option.text} (order: ${option.order})`);
      });
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkQuizData();
