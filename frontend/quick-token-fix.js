// Quick Token Fix Script - Copy paste ke browser console

// 1. Clear semua token lama
localStorage.removeItem('cyber_token');
localStorage.removeItem('token'); 
localStorage.removeItem('jwt_token');
localStorage.removeItem('authToken');
console.log('✅ All old tokens cleared');

// 2. Generate fresh token
fetch('/api/auth/generate-fresh-token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 2,
    email: 'demo@tni.au.mil.id',
    role: 'user'
  })
})
.then(res => res.json())
.then(data => {
  if (data.token) {
    localStorage.setItem('cyber_token', data.token);
    console.log('✅ Fresh token generated and saved');
    console.log('Token expires in:', data.expiresIn);
    console.log('Token expires at:', data.sessionInfo.expiresAt);
    
    // 3. Test token dengan API call
    return fetch('/api/user/profile', {
      headers: { 
        'Authorization': `Bearer ${data.token}`,
        'Content-Type': 'application/json'
      }
    });
  } else {
    throw new Error('No token in response');
  }
})
.then(res => res.json())
.then(profile => {
  console.log('✅ API test successful, profile:', profile);
  console.log('🎉 Token refresh system working properly!');
})
.catch(error => {
  console.error('❌ Error:', error);
});
