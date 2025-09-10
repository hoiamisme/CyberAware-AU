async function testCourseAPI() {
  try {
    // Test the new cybersecurity basics course (ID 10)
    const response = await fetch('http://localhost:3001/api/courses/10');
    const data = await response.json();
    
    console.log('=== NEW COURSE API RESPONSE ===');
    console.log('Title:', data.title);
    console.log('Description:', data.description);
    console.log('Level:', data.level);
    console.log('Duration:', data.duration);
    console.log('Lessons:', data.lessons ? data.lessons.length : 0);
    console.log('Quiz:', data.quiz ? data.quiz.length : 0);
    
    if (data.lessons && data.lessons.length > 0) {
      console.log('\n=== LESSONS ===');
      data.lessons.forEach((lesson, i) => {
        console.log(`${i+1}. ${lesson.title}`);
        console.log(`   Content: ${lesson.content ? lesson.content.length : 0} chars`);
      });
    }

    if (data.quiz && data.quiz.length > 0) {
      console.log('\n=== QUIZ QUESTIONS ===');
      data.quiz.forEach((q, i) => {
        console.log(`${i+1}. ${q.question}`);
        console.log(`   Options: ${q.options ? q.options.length : 0}`);
        console.log(`   Correct answer: ${q.answer}`);
      });
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testCourseAPI();
