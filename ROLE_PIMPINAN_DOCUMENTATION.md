# 👔 ROLE PIMPINAN - DASHBOARD LAPORAN

## 📋 **Overview**

Role **Pimpinan** adalah role khusus untuk kepemimpinan TNI AU yang memiliki akses ke dashboard laporan statistik dan monitoring cyber awareness program.

---

## 🔐 **Akun Pimpinan**

### **Login Credentials:**

```
Email: pimpinan@tni.au.mil.id
Password: pimpinan123
```

### **User Info:**

- **Nama:** Pimpinan TNI AU
- **Email:** pimpinan@tni.au.mil.id
- **Role:** pimpinan
- **Rank:** Marsekal
- **Unit:** Mabes TNI AU
- **Position:** Kepala Staf

---

## 🎯 **Fitur Pimpinan (Sesuai Activity Diagram)**

### **1. Login Sebagai Pimpinan** ✅

- Validasi role pimpinan
- Auto redirect ke `/pimpinan/dashboard`

### **2. Dashboard Monitoring** ✅

Menampilkan statistik lengkap:

#### **Summary Cards:**

- 📊 **Total Users** - Jumlah pengguna aktif
- 📚 **Total Courses** - Jumlah kursus tersedia
- 🎓 **Total Certificates** - Sertifikat yang diterbitkan
- ✅ **Completion Rate** - Tingkat penyelesaian kursus
- 👥 **Active Users** - User yang terdaftar di kursus

#### **Tabel Statistik Per Kursus:**

- Nama Kursus
- Level (Beginner/Intermediate/Advanced)
- Total Peserta
- Jumlah yang Selesai
- Completion Rate (%)
- Average Quiz Score
- Total Quiz Attempts

#### **Recent Activity (7 Hari Terakhir):**

- Pendaftaran Baru
- Sertifikat Diterbitkan
- Quiz Attempts

### **3. Export Report (PDF)** ✅

Tombol "Export Report (PDF)" untuk mengunduh laporan dalam format PDF:

**Isi Laporan PDF:**

- Header: Laporan Cyber Awareness TNI AU
- Tanggal Generate
- Ringkasan Statistik (Summary)
- Tabel Statistik Per Kursus
- Data Pengguna
- Data Enrollments
- Hasil Quiz (Top 50)

**Format File:**

```
Laporan-CyberAware-YYYY-MM-DD.pdf
```

---

## 🛠️ **Technical Implementation**

### **1. Database Schema**

Tidak perlu perubahan schema, field `role` di tabel `User` sudah support value apapun.

### **2. API Endpoints**

#### **GET /api/pimpinan/statistics**

Mengambil statistik lengkap untuk dashboard.

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "summary": {
    "totalUsers": 50,
    "totalCourses": 8,
    "totalCertificates": 25,
    "completionRate": 62,
    "activeUsers": 45
  },
  "courses": [...],
  "recentActivity": {
    "newEnrollments": 5,
    "newCertificates": 3,
    "quizAttempts": 15
  },
  "generatedAt": "2025-10-09T..."
}
```

#### **GET /api/pimpinan/export-report**

Mengambil data lengkap untuk generate PDF report.

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "generatedAt": "...",
    "summary": {...},
    "users": [...],
    "courses": [...],
    "enrollments": [...],
    "quizResults": [...]
  }
}
```

### **3. Frontend Pages**

#### **Page:** `/pimpinan/dashboard.tsx`

Dashboard utama pimpinan dengan:

- Auto authentication check
- Role validation (hanya pimpinan yang bisa akses)
- Fetch statistics dari API
- Export report ke PDF menggunakan jsPDF
- Responsive design dengan gradient modern

### **4. Security**

**Role-Based Access Control:**

```typescript
// Di API
if (decoded.role !== "pimpinan" && decoded.role !== "admin") {
  return res.status(403).json({
    message: "Forbidden: Pimpinan access required",
  });
}

// Di Frontend
if (user && user.role !== "pimpinan") {
  router.push("/dashboard");
  return;
}
```

---

## 📱 **User Flow (Activity Diagram)**

```
1. Login sebagai pimpinan
   ↓
2. Validasi role pimpinan
   ↓
3. Buka dashboard
   ↓
4. Tampilkan loading
   ↓
5. Query statistics:
   - Total users
   - Total courses
   - Total certificates
   - Completion rate
   ↓
6. Aggregate data
   ↓
7. Render cards (summary)
   ↓
8. Render charts/tables
   ↓
9. User pilih "Export Report"?
   ├─ Ya:
   │  ↓
   │  10. Pilih format (PDF)
   │  ↓
   │  11. Klik "Export"
   │  ↓
   │  12. Generate file
   │  ↓
   │  13. Trigger download
   │  ↓
   │  14. Download report
   │  ↓
   │  Selesai download
   │
   └─ Tidak:
      ↓
      Selesai melihat dashboard
```

---

## 🚀 **Cara Menggunakan**

### **1. Buat Akun Pimpinan** (Sudah Dibuat)

```bash
cd frontend
npx tsx prisma/seed-pimpinan.ts
```

### **2. Build Frontend**

```bash
cd frontend
npm run build
```

### **3. Start Server**

```bash
npm run dev
```

### **4. Login**

1. Buka http://localhost:3000/login
2. Email: `pimpinan@tni.au.mil.id`
3. Password: `pimpinan123`
4. Klik Login
5. Auto redirect ke `/pimpinan/dashboard`

### **5. Lihat Dashboard**

- Summary cards akan menampilkan statistik real-time
- Scroll ke bawah untuk lihat tabel per kursus
- Lihat recent activity

### **6. Export Report**

1. Klik tombol "Export Report (PDF)"
2. Wait generating...
3. PDF akan otomatis ter-download
4. Buka file PDF untuk lihat laporan lengkap

---

## 🎨 **Design Features**

### **Color Scheme:**

- Primary: Blue Gradient (#2563eb → #4338ca)
- Cards: Individual gradient colors per metric
- Table: Clean white with hover effects
- Buttons: Green gradient for export action

### **UI Components:**

- **Summary Cards:** 5 gradient cards dengan icon dan angka besar
- **Statistics Table:** Full-width table dengan zebra striping
- **Export Button:** Prominent green button di top-right
- **Loading States:** Spinner animation saat loading
- **Recent Activity:** 3 cards dengan background colored

### **Responsive Design:**

- Mobile: 1 column cards
- Tablet: 2-3 columns
- Desktop: 5 columns for summary, full table width

---

## 📊 **Statistics Tracked**

### **User Metrics:**

- Total registered users (excluding admin/pimpinan)
- Active users (enrolled in courses)
- User completion rate

### **Course Metrics:**

- Total courses available
- Enrollments per course
- Completion rate per course
- Average quiz scores
- Quiz attempt counts

### **Certificate Metrics:**

- Total certificates issued
- Certificates per course
- Recent certificates (7 days)

### **Activity Metrics:**

- New enrollments (7 days)
- New certificates (7 days)
- Quiz attempts (7 days)

---

## 🔒 **Security Notes**

1. **Authentication Required:** Must login with pimpinan role
2. **Role Validation:** API checks role before returning data
3. **JWT Token:** Secure token-based authentication
4. **Data Privacy:** Only aggregated statistics, no personal data exposed
5. **Access Control:** Pimpinan and Admin can access (admin untuk debugging)

---

## ✅ **Testing Checklist**

- [x] Akun pimpinan created successfully
- [x] Login redirect to pimpinan dashboard
- [x] Statistics API returns correct data
- [x] Dashboard displays all metrics
- [x] Export report generates PDF
- [x] PDF download works
- [x] Role validation working
- [x] Non-pimpinan users redirected
- [x] Responsive design
- [x] Loading states functional

---

## 📝 **Future Enhancements**

1. **Charts:** Add bar/pie charts using Chart.js
2. **Filters:** Filter by date range, course, user
3. **Excel Export:** Add Excel format option
4. **Email Report:** Auto-send report via email
5. **Scheduled Reports:** Weekly/monthly automatic reports
6. **Historical Data:** Track trends over time
7. **Drill-Down:** Click course to see detailed stats
8. **User Details:** View individual user progress

---

## 🎯 **Success Criteria**

✅ **Pimpinan dapat:**

1. Login dengan credentials khusus
2. Melihat dashboard statistik real-time
3. Monitoring progress semua kursus
4. Export laporan dalam format PDF
5. Melihat aktivitas terkini (7 hari)

✅ **Dashboard menampilkan:**

1. Total users, courses, certificates
2. Completion rate keseluruhan
3. Statistik per kursus (tabel)
4. Activity summary
5. Timestamp data

✅ **Export PDF berisi:**

1. Header dan tanggal
2. Summary statistics
3. Course statistics table
4. Professional formatting

---

## 👨‍💼 **Role Hierarchy**

```
Admin (admin)
  ├─ Full access to all features
  ├─ User management
  ├─ Course management
  └─ Can access pimpinan dashboard (for debugging)

Pimpinan (pimpinan)
  ├─ Read-only access
  ├─ View all statistics
  ├─ Export reports
  └─ No edit capabilities

User/Student (student/user)
  ├─ Enroll in courses
  ├─ Take quizzes
  ├─ Get certificates
  └─ View own progress only
```

---

## 📞 **Support**

Untuk pertanyaan atau issue terkait role pimpinan:

1. Check login credentials
2. Verify role in database: `SELECT * FROM User WHERE email = 'pimpinan@tni.au.mil.id'`
3. Check browser console for errors
4. Verify API responses in Network tab

---

**Dokumentasi dibuat:** 9 Oktober 2025  
**Status:** ✅ Fully Implemented & Tested
