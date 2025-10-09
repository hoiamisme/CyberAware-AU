# 🚀 Quick Start Guide - Password Recovery Feature

## ⚡ Cara Cepat Menjalankan & Testing

### 1️⃣ Start Development Server

```bash
cd c:\Users\azzam\CyberAwareAU\frontend
npm run dev
```

Server akan berjalan di: **http://localhost:3001**

---

### 2️⃣ Test User Registration dengan Security Questions

1. **Buka halaman registrasi:**  
   http://localhost:3001/register

2. **Isi semua field:**

   - Nama Lengkap: `Test User`
   - Email: `test@tni.au.mil.id`
   - Pangkat: Pilih salah satu
   - Unit: `Test Unit`
   - Password: `Password123!` (min 8 karakter, harus kuat)
   - Konfirmasi Password: `Password123!`

3. **Pilih 3 Security Questions (HARUS BERBEDA):**

   **Pertanyaan 1:** "Siapa nama ibu kandung Anda?"  
   **Jawaban 1:** `Siti`

   **Pertanyaan 2:** "Di kota mana Anda dilahirkan?"  
   **Jawaban 2:** `Jakarta`

   **Pertanyaan 3:** "Apa nama hewan peliharaan pertama Anda?"  
   **Jawaban 3:** `Kuro`

4. **Verifikasi CAPTCHA** (3 + 5 = ?)

5. **Klik "Daftar"**

6. ✅ **Hasil:** Redirect ke halaman login dengan pesan sukses

---

### 3️⃣ Test Password Recovery (Reset Password)

#### Step 1: Email Verification

1. **Buka halaman login:**  
   http://localhost:3001/login

2. **Klik "🔒 Lupa Password?"**

3. **Masukkan email:**  
   `test@tni.au.mil.id`

4. **Verifikasi CAPTCHA**

5. **Klik "Verifikasi Email"**

6. ✅ **Hasil:** Sistem menampilkan 3 pertanyaan keamanan yang dipilih saat registrasi

#### Step 2: Jawab Security Questions

1. **Jawab pertanyaan 1:**  
   `Siti` (case-insensitive, bisa `siti` atau `SITI`)

2. **Jawab pertanyaan 2:**  
   `Jakarta`

3. **Jawab pertanyaan 3:**  
   `Kuro`

4. **Klik "Verifikasi Jawaban"**

5. ✅ **Hasil:** Lanjut ke form password baru

#### Step 3: Set Password Baru

1. **Password Baru:**  
   `NewPassword456!`

2. **Konfirmasi Password:**  
   `NewPassword456!`

3. **Klik "Ubah Password"**

4. ✅ **Hasil:** Success screen → "Password Berhasil Diubah!"

5. **Klik "Login Sekarang"**

#### Step 4: Login dengan Password Baru

1. **Email:** `test@tni.au.mil.id`

2. **Password:** `NewPassword456!` (password baru)

3. **Klik "Masuk"**

4. ✅ **Hasil:** Login berhasil → redirect ke dashboard

---

## 🧪 Test Cases

### ✅ Happy Path (Semua Benar)

```
Register → Pilih 3 questions → Jawab → Submit → Success
Reset → Email → Questions → New Password → Success → Login
```

### ❌ Error Cases

#### Registration Errors:

- [ ] Pilih pertanyaan yang sama → "Ketiga pertanyaan keamanan harus berbeda"
- [ ] Jawaban < 2 karakter → "Jawaban terlalu pendek (minimal 2 karakter)"
- [ ] Jawaban > 100 karakter → "Jawaban terlalu panjang (maksimal 100 karakter)"
- [ ] Skip CAPTCHA → "Silakan verifikasi captcha terlebih dahulu"

#### Reset Password Errors:

- [ ] Email tidak terdaftar → "Email tidak ditemukan"
- [ ] Jawaban salah → "Satu atau lebih jawaban tidak sesuai"
- [ ] Password < 8 chars → "Password minimal 8 karakter"
- [ ] Password != Konfirmasi → "Password dan konfirmasi password tidak sama"
- [ ] Skip CAPTCHA → "Silakan verifikasi captcha terlebih dahulu"

---

## 🔍 Troubleshooting

### Error: "securityQuestion1 does not exist"

```bash
# Solution: Regenerate Prisma Client
cd c:\Users\azzam\CyberAwareAU\frontend
npx prisma generate
```

### TypeScript Errors Persist

```bash
# Clear cache and restart
Remove-Item -Recurse -Force .next
npm run dev
```

### Database Issues

```bash
# View database in browser
npx prisma studio
# Check if securityQuestion1-3 fields exist in User table
```

### Server Not Starting

```bash
# Check if port 3001 is available
netstat -ano | findstr :3001

# Kill process if needed
taskkill /PID <PID> /F

# Start again
npm run dev
```

---

## 📋 Pre-Flight Checklist

Sebelum testing, pastikan:

- [x] Database schema updated (`npx prisma db push` sukses)
- [x] Prisma Client regenerated (`npx prisma generate` sukses)
- [x] `frontend/src/utils/securityQuestions.ts` exists
- [x] `frontend/src/pages/register.tsx` updated
- [x] `frontend/src/pages/reset-password.tsx` exists
- [x] 3 API files in `frontend/src/pages/api/auth/reset-password/` exist
- [x] `.next` cache cleared (optional, jika ada error)
- [x] Dev server running (`npm run dev`)

---

## 🎯 Success Criteria

### Registration Success:

✅ Form submit berhasil  
✅ Redirect ke login page  
✅ Data tersimpan di database (check dengan `npx prisma studio`)  
✅ Semua 6 field security questions terisi (questions + hashed answers)

### Password Reset Success:

✅ Email verification berhasil → tampil 3 questions  
✅ Answer verification berhasil → tampil form password baru  
✅ Password update berhasil → success screen  
✅ Login dengan password baru berhasil → masuk ke dashboard

---

## 🎨 UI Preview

### Registration Page

```
┌─────────────────────────────────────┐
│  Logo TNI AU                        │
│  Daftar Akun Baru                   │
│                                     │
│  [Nama]  [Email]                    │
│  [Pangkat]  [Unit]                  │
│                                     │
│  🔐 Pertanyaan Keamanan             │
│  Pilih 3 pertanyaan berbeda...      │
│                                     │
│  [Pertanyaan 1 ▼]  [Jawaban 1]      │
│  [Pertanyaan 2 ▼]  [Jawaban 2]      │
│  [Pertanyaan 3 ▼]  [Jawaban 3]      │
│                                     │
│  [Password]  [Konfirmasi]           │
│  [CAPTCHA: 3 + 5 = ?]               │
│  [Daftar]                           │
└─────────────────────────────────────┘
```

### Reset Password Page

```
┌─────────────────────────────────────┐
│  Logo TNI AU                        │
│  Reset Password                     │
│  ● ○ ○  (Progress: step 1/3)        │
│                                     │
│  📧 Verifikasi Email                │
│  [Email TNI AU]                     │
│  [CAPTCHA]                          │
│  [Verifikasi Email]                 │
│                                     │
│  🔒 Lupa Password? ← Link           │
└─────────────────────────────────────┘

After email verified:
┌─────────────────────────────────────┐
│  🔐 Jawab Pertanyaan Keamanan       │
│  ○ ● ○  (Progress: step 2/3)        │
│                                     │
│  Q1: [User's question 1]            │
│  [Answer 1]                         │
│  Q2: [User's question 2]            │
│  [Answer 2]                         │
│  Q3: [User's question 3]            │
│  [Answer 3]                         │
│  [Verifikasi Jawaban]               │
└─────────────────────────────────────┘

After answers verified:
┌─────────────────────────────────────┐
│  🔑 Buat Password Baru              │
│  ○ ○ ●  (Progress: step 3/3)        │
│                                     │
│  [Password Baru] 👁️                │
│  [Konfirmasi Password] 👁️           │
│  [Ubah Password]                    │
└─────────────────────────────────────┘

Success:
┌─────────────────────────────────────┐
│  ✅                                 │
│  Password Berhasil Diubah!          │
│  Silakan login dengan password baru │
│  [Login Sekarang]                   │
└─────────────────────────────────────┘
```

---

## 📞 Support

Jika menemukan bug atau ada pertanyaan:

1. Check `PASSWORD_RECOVERY_DOCUMENTATION.md` untuk detail lengkap
2. Check TypeScript errors dengan VS Code
3. Check browser console untuk errors
4. Check terminal output untuk API errors

---

**Ready to test? Let's go! 🚀**

```bash
cd c:\Users\azzam\CyberAwareAU\frontend
npm run dev
# Open http://localhost:3001/register
```
