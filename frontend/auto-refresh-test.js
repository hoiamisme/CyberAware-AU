// Auto-refresh test script - Paste di browser console

console.log('🔄 Testing auto-refresh system...');

// Simulasi expired token
const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVtYWlsIjoiZGVtb0B0bmkuYXUubWlsLmlkIiwicm9sZSI6InVzZXIiLCJzZXNzaW9uSWQiOiIyXzE3MjU4NTk3NDc5NzJfcGxncXZ6eCIsImRldmljZSI6IlVua25vd24iLCJsb2dpblRpbWUiOiIyMDI1LTA5LTA5VDAzOjM1OjQ3Ljk3MloiLCJpYXQiOjE3MjU4NTk3NDcsImV4cCI6MTcyNTg1OTc0N30.dummy-signature';

// Set expired token
localStorage.setItem('cyber_token', expiredToken);
console.log('📅 Set expired token');

// Test API call yang akan trigger auto-refresh
fetch('/api/user/profile', {
  headers: {
    'Authorization': `Bearer ${expiredToken}`,
    'Content-Type': 'application/json'
  }
})
.then(response => {
  console.log('📡 API Response status:', response.status);
  return response.json();
})
.then(data => {
  console.log('📋 API Response data:', data);
  
  // Check if new token was set
  const newToken = localStorage.getItem('cyber_token');
  if (newToken && newToken !== expiredToken) {
    console.log('✅ Auto-refresh SUCCESS! New token set');
    console.log('🔑 New token:', newToken.substring(0, 50) + '...');
  } else {
    console.log('❌ Auto-refresh FAILED - token not refreshed');
  }
})
.catch(error => {
  console.error('❌ Error during auto-refresh test:', error);
});

// Alternatif: Test refresh endpoint langsung
setTimeout(() => {
  console.log('🔄 Testing refresh endpoint directly...');
  
  fetch('/api/auth/refresh-token', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${expiredToken}`,
      'Content-Type': 'application/json'
    }
  })
  .then(response => {
    console.log('🔄 Refresh endpoint status:', response.status);
    return response.json();
  })
  .then(data => {
    console.log('🔄 Refresh response:', data);
    if (data.token) {
      localStorage.setItem('cyber_token', data.token);
      console.log('✅ Manual refresh SUCCESS!');
    }
  })
  .catch(error => {
    console.error('❌ Manual refresh error:', error);
  });
}, 2000);
