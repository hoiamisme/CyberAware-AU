# Token Refresh Testing Guide

## 🔧 Langkah-langkah untuk Test Token Refresh

### 1. **Akses Test Page**

Buka browser dan pergi ke: `http://localhost:3000/test-token-refresh`

### 2. **Generate Fresh Token**

Klik tombol "Generate User Token" atau "Generate Admin Token" untuk membuat token baru yang tidak expired.

### 3. **Test API Call**

Klik "Test API Call" untuk menguji apakah token bekerja dengan baik.

### 4. **Test Auto-Refresh (Manual)**

Untuk menguji auto-refresh secara manual:

1. Buka Developer Console (F12)
2. Jalankan command berikut:

```javascript
// Generate token baru (akan otomatis disimpan)
fetch("/api/auth/generate-fresh-token", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    userId: 2,
    email: "demo@tni.au.mil.id",
    role: "user",
  }),
})
  .then((res) => res.json())
  .then((data) => {
    localStorage.setItem("cyber_token", data.token);
    console.log("Fresh token set:", data.token);
    console.log("Expires in:", data.expiresIn);
  });
```

### 5. **Clear Expired Token dan Test Auto-Refresh**

```javascript
// Clear semua token
localStorage.removeItem("cyber_token");
localStorage.removeItem("token");
localStorage.removeItem("jwt_token");
console.log("All tokens cleared");

// Test API call tanpa token (akan trigger auto-refresh jika ada)
fetch("/api/user/profile", {
  headers: { Authorization: "Bearer expired-token-here" },
})
  .then((res) => res.json())
  .then((data) => {
    console.log("API Response:", data);
  });
```

### 6. **Monitor Console Logs**

Perhatikan console logs untuk melihat:

- ✅ "Token expired, will attempt refresh"
- ✅ "Token refreshed successfully"
- ✅ "Fresh token generated and set"

### 7. **Test Flow Normal**

1. Generate fresh token
2. Test API call (harus berhasil)
3. Monitor bahwa tidak ada error JWT expired lagi

## 🎯 Expected Results

- **No More JWT Expired Errors**: Error "TokenExpiredError: jwt expired" seharusnya tidak muncul lagi
- **Graceful Handling**: Jika token expired, sistem akan log info (bukan error) dan attempt refresh
- **Auto-Refresh Works**: API calls akan otomatis retry dengan token baru
- **User Experience**: User tidak terganggu dengan expired token issues

## 🔍 Debugging

Jika masih ada masalah:

1. Check console logs untuk error patterns
2. Verify token expiry di test page
3. Test manual API calls via browser dev tools
4. Check network tab untuk refresh token calls
