# 🧪 Test Script: PDF Generation - Dashboard Pimpinan

## Prerequisites

1. ✅ Server running: `cd frontend && npm run dev`
2. ✅ Browser: Chrome/Edge/Firefox (latest version)
3. ✅ Login sebagai pimpinan

---

## 🔍 Testing Steps

### Step 1: Login

```
URL: http://localhost:3001/login
Email: pimpinan@tni.au.mil.id
Password: pimpinan123
```

**Expected**: Redirect to `/pimpinan/dashboard`

---

### Step 2: Verify Dashboard Loads

**Check:**

- ✅ 5 summary cards appear (Total Users, Courses, Certificates, etc.)
- ✅ Course statistics table populated
- ✅ Recent activity section shows data
- ✅ "Export Report (PDF)" button visible

---

### Step 3: Open Browser Console

**How:** Press `F12` or `Right-click → Inspect → Console tab`

**Why:** To see detailed error logs if PDF generation fails

---

### Step 4: Click "Export Report (PDF)"

**Location:** Green button above the course statistics table

**Watch for console logs:**

```
[EXPORT] Calling export-report API...
[EXPORT SUCCESS] Data received: {summary: {...}, courses: [...], ...}
[PDF] Starting PDF generation with data: ...
[PDF SUCCESS] PDF saved: Laporan-CyberAware-2025-10-09.pdf
```

---

## ✅ Success Criteria

### A. No Errors

- ❌ NO alert saying "Gagal mengekspor laporan"
- ❌ NO alert saying "Gagal membuat PDF"
- ❌ NO red errors in browser console

### B. PDF Downloaded

- ✅ File download starts automatically
- ✅ Filename: `Laporan-CyberAware-YYYY-MM-DD.pdf`
- ✅ File size: ~50-200 KB (depending on data)

### C. PDF Content

Open the downloaded PDF and verify:

1. **Header Section**

   - Title: "LAPORAN CYBER AWARENESS"
   - Subtitle: "TNI ANGKATAN UDARA"
   - Date: Today's date in Indonesian format

2. **Ringkasan Statistik**

   - Total Pengguna Aktif: [number] personel
   - Total Program Kursus: [number] program
   - Sertifikat Diterbitkan: [number] sertifikat
   - Tingkat Penyelesaian: [percentage]%
   - Pengguna Aktif: [number] personel

3. **Table: Statistik Detail Per Kursus**

   - Headers: Nama Kursus, Level, Terdaftar, Selesai, Rate, Quiz, Avg Score
   - Data rows with all 8 courses
   - Proper formatting and alignment

4. **Aktivitas 7 Hari Terakhir**

   - Pendaftaran Baru: [number]
   - Sertifikat Baru: [number]
   - Percobaan Quiz: [number]

5. **Footer**
   - Text: "Dokumen ini dihasilkan secara otomatis oleh Sistem Cyber Awareness TNI AU"
   - Timestamp: "Dicetak pada: [date and time]"

---

## 🐛 Common Issues & Solutions

### Issue 1: Button shows "Generating..." forever

**Cause:** API request stuck or failed
**Solution:**

1. Check browser console for error
2. Check Network tab → Look for `/api/pimpinan/export-report` request
3. If 401/403 error → Token expired, logout and login again

### Issue 2: Alert "Gagal mengekspor laporan"

**Cause:** API endpoint returning error
**Console shows:** `[EXPORT ERROR] API response: {...}`
**Solution:**

1. Check what error is returned
2. Verify demo token is valid
3. Check backend server is running

### Issue 3: Alert "Gagal membuat PDF"

**Cause:** PDF generation failed
**Console shows:** `[PDF ERROR] Failed to generate PDF: ...`
**Solution:**

1. Check if data structure is correct
2. Verify jsPDF and jspdf-autotable are installed
3. Try clearing browser cache and reload

### Issue 4: PDF downloads but is corrupted/blank

**Cause:** Data missing or incorrect format
**Solution:**

1. Check console for `[PDF] Starting PDF generation with data: ...`
2. Verify `data.summary`, `data.courses`, `data.recentActivity` all exist
3. Check if `data.courses` is array and not empty

### Issue 5: Table not showing in PDF

**Cause:** autoTable import issue
**Solution:**

1. Verify `import autoTable from 'jspdf-autotable'` at top of file
2. Check if `autoTable(pdf, {...})` is called correctly
3. Restart dev server after changes

---

## 📊 Test Data Verification

Current test data (as of screenshot):

- Total Users: **6**
- Total Courses: **8**
- Total Certificates: **14**
- Completion Rate: **74%**
- Active Users: **3**

Courses in table:

1. Keluarga & Anak (Keamanan Digital) - beginner - 2/1
2. Perlindungan Data Pribadi & Operasi - expert - 2/1
3. Etika & Keamanan Media Sosial - intermediate - 2/2
4. Keamanan Perangkat Pribadi - beginner - 2/1
5. Keamanan Akun & Identitas Digital - beginner - 2/2
6. Definisi Cybersecurity & Relevansinya bagi TNI AU - beginner - 3/2
7. Respon Cepat Insiden Sehari-Hari - beginner - 3/3
8. Literasi Digital & Sikap Bijak Online - beginner - 3/2

**If PDF doesn't match this data → Data fetch issue**

---

## 🚀 Quick Test Command

```bash
# 1. Start server
cd c:\Users\azzam\CyberAwareAU\frontend
npm run dev

# 2. Open browser
start http://localhost:3001/login

# 3. Login and test PDF export
```

---

## 📝 Test Report Template

Date: ****\_\_\_****  
Tester: ****\_\_\_****

| Step                | Expected                     | Result | Pass/Fail | Notes |
| ------------------- | ---------------------------- | ------ | --------- | ----- |
| Login as pimpinan   | Redirect to dashboard        |        | ⬜        |       |
| Dashboard loads     | All cards visible            |        | ⬜        |       |
| Click Export button | Button shows "Generating..." |        | ⬜        |       |
| API call            | Success logs in console      |        | ⬜        |       |
| PDF generation      | Success logs in console      |        | ⬜        |       |
| PDF download        | File downloaded              |        | ⬜        |       |
| PDF content         | All sections present         |        | ⬜        |       |

**Overall Result:** ⬜ PASS / ⬜ FAIL

**Issues Found:**

- ***
- ***

**Additional Notes:**

---

---

---

**Last Updated:** October 9, 2025  
**Test Version:** v1.0
