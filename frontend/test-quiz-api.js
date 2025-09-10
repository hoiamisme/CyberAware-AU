// test-quiz-api.js
const fetch = require('node-fetch');

async function testQuizAPI() {
  try {
    console.log('Testing Quiz API...');
    
    const response = await fetch('http://localhost:3001/api/admin/quizzes', {
      headers: {
        'Authorization': 'Bearer demo-admin-token-12345'
      }
    });
    
    console.log('Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Number of quizzes:', data.length);
      
      if (data.length > 0) {
        console.log('First quiz sample:');
        console.log('- ID:', data[0].id);
        console.log('- Question:', data[0].question);
        console.log('- Course:', data[0].course?.title || 'No course');
        console.log('- Options count:', data[0].options?.length || 0);
      }
    } else {
      console.log('API Error:', await response.text());
    }
    
  } catch (error) {
    console.error('Fetch error:', error.message);
  }
}

testQuizAPI();
