async function testQuizOptions() {
  try {
    const response = await fetch('http://localhost:3001/api/courses/10');
    const data = await response.json();
    
    console.log('=== QUIZ OPTIONS TEST ===');
    
    if (data.quiz && data.quiz.length > 0) {
      const firstQuiz = data.quiz[0];
      console.log('First question:', firstQuiz.question);
      console.log('Options format:');
      console.log(JSON.stringify(firstQuiz.options, null, 2));
      
      console.log('\nSecond question:', data.quiz[1].question);
      console.log('Options format:');
      console.log(JSON.stringify(data.quiz[1].options, null, 2));
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testQuizOptions();
