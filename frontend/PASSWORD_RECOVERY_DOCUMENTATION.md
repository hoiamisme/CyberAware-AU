# 🔐 Fitur Password Recovery (Lupa Password) - Documentation

## 📋 Overview

Sistem password recovery menggunakan **Security Questions** yang dipilih user saat registrasi. Metode ini aman untuk environment TNI AU yang tidak memiliki email server eksternal.

---

## 🎯 Fitur Utama

### 1. **Security Questions**

- User memilih **3 pertanyaan** dari 18 pertanyaan yang tersedia
- Pertanyaan dikategorikan:
  - Personal (4 pertanyaan)
  - Militer TNI AU (5 pertanyaan)
  - Keluarga (3 pertanyaan)
  - Preferensi (3 pertanyaan)
  - Kenangan (3 pertanyaan)

### 2. **Keamanan**

- Jawaban di-hash menggunakan bcrypt (10 rounds)
- Case-insensitive comparison (normalized lowercase)
- Validasi: 2-100 karakter
- Token JWT temporary (15 menit)
- CAPTCHA protection pada step pertama

### 3. **User Flow**

```
1. User klik "Lupa Password" di halaman login
   ↓
2. Masukkan email + verify CAPTCHA
   ↓
3. Sistem tampilkan 3 security questions user
   ↓
4. User jawab pertanyaan
   ↓
5. Sistem verify jawaban (hash comparison)
   ↓
6. Jika benar → Masukkan password baru
   ↓
7. Password diubah → Redirect ke login
```

---

## 📁 File yang Dibuat/Dimodifikasi

### ✅ Database Schema

- **File**: `frontend/prisma/schema.prisma`
- **Perubahan**: Menambah 6 field baru ke model User
  ```prisma
  securityQuestion1  String?
  securityAnswer1    String?
  securityQuestion2  String?
  securityAnswer2    String?
  securityQuestion3  String?
  securityAnswer3    String?
  ```
- **Migration**: `npx prisma db push` (berhasil)

### ✅ Utility Functions

- **File**: `frontend/src/utils/securityQuestions.ts`
- **Exports**:
  - `SECURITY_QUESTIONS`: Array 18 pertanyaan
  - `validateSecurityAnswer()`: Validasi jawaban (length, empty check)
  - `normalizeAnswer()`: Normalize untuk comparison (lowercase + trim)

### ✅ Registration Page

- **File**: `frontend/src/pages/register.tsx`
- **Perubahan**:
  - Import `SECURITY_QUESTIONS` dan `validateSecurityAnswer`
  - Tambah 6 field ke formData state
  - Tambah validasi security questions
  - Tambah UI section (3 dropdowns + 3 input answers)
  - Update API call untuk mengirim 6 field baru
- **Script auto-update**: `frontend/update-register.py`

### ✅ Register API

- **File**: `frontend/src/pages/api/auth/register.ts`
- **Perubahan**:
  - Accept 6 field baru dari request body
  - Validasi: semua field terisi, tidak ada duplikat pertanyaan
  - Hash jawaban sebelum disimpan (bcrypt.hash dengan normalize)
  - Simpan ke database

### ✅ Reset Password Page

- **File**: `frontend/src/pages/reset-password.tsx` (NEW)
- **Fitur**:
  - Multi-step form (email → questions → new password → success)
  - Progress indicator (3 dots)
  - CAPTCHA verification (step 1)
  - Security questions display (step 2)
  - Password visibility toggle (step 3)
  - Success screen dengan redirect ke login

### ✅ Reset Password APIs (3 files)

#### 1. Verify Email

- **File**: `frontend/src/pages/api/auth/reset-password/verify-email.ts`
- **Method**: POST
- **Input**: `{ email }`
- **Output**: `{ success, questions: [q1, q2, q3] }`
- **Validasi**:
  - Email exists
  - User has security questions set

#### 2. Verify Answers

- **File**: `frontend/src/pages/api/auth/reset-password/verify-answers.ts`
- **Method**: POST
- **Input**: `{ email, answers: [a1, a2, a3] }`
- **Output**: `{ success, token }`
- **Proses**:
  - bcrypt.compare setiap jawaban (case-insensitive)
  - Generate JWT token (15 min expiry) jika semua benar
- **Token payload**: `{ userId, email, purpose: 'password-reset' }`

#### 3. Set New Password

- **File**: `frontend/src/pages/api/auth/reset-password/set-new-password.ts`
- **Method**: POST
- **Input**: `{ email, newPassword, token }`
- **Output**: `{ success, message }`
- **Proses**:
  - Verify JWT token (purpose + email match)
  - Validate password length (min 8 chars)
  - Hash new password
  - Update database

### ✅ Login Page

- **File**: `frontend/src/pages/login.tsx`
- **Perubahan**: Tambah link "🔒 Lupa Password?" yang redirect ke `/reset-password`

---

## 🗂️ Database Changes

### Migration History

```bash
# Attempt 1: npx prisma migrate dev → FAILED (shadow DB issue)
# Solution: npx prisma db push → SUCCESS (69ms)
# Generated: Prisma Client v6.14.0
```

### Schema After Migration

```prisma
model User {
  // ... existing fields ...

  // Security Questions (NEW)
  securityQuestion1  String?  // "Siapa nama ibu kandung Anda?"
  securityAnswer1    String?  // "$2a$10$hashed..." (bcrypt)
  securityQuestion2  String?  // "Di pangkalan mana Anda pertama kali bertugas?"
  securityAnswer2    String?  // "$2a$10$hashed..." (bcrypt)
  securityQuestion3  String?  // "Apa nama hewan peliharaan pertama Anda?"
  securityAnswer3    String?  // "$2a$10$hashed..." (bcrypt)
}
```

---

## 🧪 Testing Guide

### 1. Test Registrasi dengan Security Questions

```bash
# Start dev server
cd c:\Users\azzam\CyberAwareAU\frontend
npm run dev
```

1. Buka http://localhost:3001/register
2. Isi semua field termasuk 3 security questions:
   - Pilih 3 pertanyaan BERBEDA dari dropdown
   - Isi jawaban (minimal 2 karakter)
3. Verifikasi CAPTCHA
4. Submit form
5. ✅ Harus redirect ke login

### 2. Test Password Recovery Flow

**Step 1: Email Verification**

1. Buka http://localhost:3001/login
2. Klik "🔒 Lupa Password?"
3. Masukkan email yang sudah terdaftar
4. Verifikasi CAPTCHA
5. Submit
6. ✅ Harus tampil 3 security questions

**Step 2: Answer Questions**

1. Jawab 3 pertanyaan dengan benar (case-insensitive)
2. Submit
3. ✅ Harus lanjut ke form password baru

**Step 3: Set New Password**

1. Masukkan password baru (min 8 chars)
2. Konfirmasi password
3. Submit
4. ✅ Harus tampil success screen
5. ✅ Klik "Login Sekarang" → redirect ke /login
6. ✅ Login dengan password baru → harus berhasil

### 3. Test Error Cases

**Duplicate Questions**

- Pilih pertanyaan yang sama → Error: "Ketiga pertanyaan keamanan harus berbeda"

**Short Answer**

- Isi jawaban < 2 chars → Error: "Jawaban terlalu pendek"

**Wrong Answers**

- Jawab salah di recovery → Error: "Satu atau lebih jawaban tidak sesuai"

**Email Not Found**

- Masukkan email tidak terdaftar → Error: "Email tidak ditemukan"

**No CAPTCHA**

- Submit tanpa CAPTCHA → Error: "Silakan verifikasi captcha"

**Expired Token**

- Tunggu > 15 menit di step 3 → Error: "Token tidak valid atau sudah kadaluarsa"

---

## 🔒 Security Features

### 1. **Answer Hashing**

```typescript
// Registration (normalize before hash)
const hashedAnswer = await bcrypt.hash(answer.trim().toLowerCase(), 10);

// Verification (compare with normalized)
const match = await bcrypt.compare(
  userInput.trim().toLowerCase(),
  hashedAnswer
);
```

### 2. **Token Security**

- JWT dengan 15 minute expiry
- Purpose-specific token (`purpose: 'password-reset'`)
- Email verification in token payload
- Cannot reuse token after password change

### 3. **CAPTCHA Protection**

- Required on email verification step
- Prevents automated brute force attempts

### 4. **Case-Insensitive Comparison**

- User tidak perlu ingat exact case
- Lebih user-friendly tapi tetap aman (hash comparison)

---

## 📊 18 Security Questions

### Personal (4)

1. Siapa nama ibu kandung Anda?
2. Di kota mana Anda dilahirkan?
3. Apa nama hewan peliharaan pertama Anda?
4. Apa nama sekolah dasar Anda?

### Militer TNI AU (5)

5. Di pangkalan mana Anda pertama kali bertugas?
6. Siapa nama komandan pertama Anda saat baru masuk TNI AU?
7. Apa nomor 4 digit terakhir NRP (Nomor Registrasi Personel) Anda?
8. Di tahun berapa Anda lulus pendidikan dasar militer?
9. Apa nama kota tempat Anda mengikuti pendidikan militer pertama?

### Keluarga (3)

10. Apa nama panggilan ayah Anda?
11. Di bulan apa Anda menikah? (atau jika belum: bulan lahir adik/kakak tertua)
12. Apa nama lengkap kakek dari pihak ayah Anda?

### Preferensi (3)

13. Apa makanan favorit Anda saat masa kecil?
14. Apa merk mobil/motor pertama yang Anda miliki?
15. Apa nama tim olahraga favorit Anda?

### Kenangan (3)

16. Di kota mana Anda menghabiskan liburan terbaik Anda?
17. Apa hobi Anda saat remaja?
18. Siapa nama sahabat terbaik Anda saat SMA?

---

## 🚀 Deployment Checklist

- [x] Database schema updated (6 new fields)
- [x] Prisma Client regenerated
- [x] Security questions utility created (18 questions)
- [x] Registration page updated (UI + validation)
- [x] Registration API updated (accept + hash answers)
- [x] Reset password page created (3-step flow)
- [x] 3 API endpoints created (verify-email, verify-answers, set-password)
- [x] Login page updated (add "Lupa Password" link)
- [ ] **PENDING**: User testing
- [ ] **PENDING**: Production deployment

---

## 🛠️ Commands Reference

```bash
# Development
cd c:\Users\azzam\CyberAwareAU\frontend
npm run dev

# Database
npx prisma db push              # Apply schema changes
npx prisma generate             # Regenerate Prisma Client
npx prisma studio               # View database

# Auto-update script (register.tsx)
python update-register.py

# Restore backup if needed
Copy-Item src\pages\register.tsx.backup src\pages\register.tsx
```

---

## 📝 Notes

### Why Security Questions?

- ✅ No email server required (TNI AU internal system)
- ✅ Self-service (no admin intervention)
- ✅ Secure (bcrypt hashing)
- ✅ User-friendly (18 diverse questions)
- ✅ Military-specific questions (relevant to TNI AU personnel)

### Alternative Methods Rejected

1. **Email OTP** → No email server available
2. **SMS OTP** → Adds cost + external dependency
3. **Admin Approval** → Not self-service, slow
4. **Social Login** → Security concern for military system

### Future Enhancements

- [ ] Rate limiting on verify-answers API (prevent brute force)
- [ ] Audit log for password reset attempts
- [ ] Admin dashboard to view recovery statistics
- [ ] Optional: Add more questions to the pool (maintain 18+ total)

---

## 🎉 Implementation Status

**COMPLETED** ✅

- Database schema
- Utility functions
- Registration flow
- Reset password flow
- API endpoints
- Login page integration

**READY FOR TESTING** 🧪

- Full password recovery system is code-complete
- Awaiting user testing and feedback

---

**Developed by:** GitHub Copilot AI Assistant  
**Date:** 2025  
**Project:** CyberAware TNI AU  
**Feature:** Password Recovery via Security Questions
