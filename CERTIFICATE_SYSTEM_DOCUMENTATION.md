# 🎓 Certificate System - Final Implementation

## ✅ **Requirement**

**Certificate auto-generate** ketika user **selesai quiz dengan nilai ≥80%**  
Tombol "Unduh Sertifikat" **hanya muncul di My Courses** jika certificate sudah ada

---

## 🔧 **Changes Made**

### 1. **Certificate Generation Logic (80% Passing Score)**

#### **Backend API**

- **File:** `frontend/src/pages/api/certificates/generate.ts`
- **Change:** Updated passing score from 100% to 80%

```typescript
const passingScore = Math.ceil(totalQuestions * 0.8); // 80% passing
if (bestAttempt.score >= passingScore) {
  // Generate certificate
}
```

#### **Quiz Submit API**

- **File:** `frontend/src/pages/api/quiz-attempts/submit.ts`
- **Change:** Mark `isPerfectScore = true` when score ≥80%

```typescript
const passingScore = Math.ceil(quizQuestions.length * 0.8); // 80% is passing
const isPerfectScore = correctAnswers >= passingScore;
```

---

### 2. **Automatic Certificate Generation on Quiz Completion**

#### **Course Quiz Page**

- **File:** `frontend/src/pages/courses/[courseId]/index.tsx`
- **Logic:** Auto-generate certificate after quiz completion if score ≥80%

**For Legacy Quiz (Line 798-800):**

```typescript
if (passingScore) {
  generateCertificate(course.id, course.title);
}
```

**For Randomized Quiz (Line 387-390):**

```typescript
if (passingScore) {
  generateCertificate(course.id, course.title);
}
```

**Certificate Generation Function (Line 687-716):**

```typescript
const generateCertificate = async (courseId: number, courseTitle: string) => {
  try {
    const response = await fetch("/api/certificates/generate", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ courseId }),
    });

    if (response.ok) {
      const cert = await response.json();
      setCertificate(cert);
      setTimeout(() => setShowCertificateModal(true), 2000);
    }
  } catch (error) {
    console.error("Failed to generate certificate:", error);
  }
};
```

---

### 3. **My Courses - Certificate Button Display**

#### **API Enrollment**

- **File:** `frontend/src/pages/api/enrollments/me.ts`
- **Logic:** Fetch user certificates and add `hasCertificate` field to each enrollment

```typescript
// Fetch certificates separately for this user
const userCertificates = await prisma.certificate.findMany({
  where: { userId: userId },
  select: { id: true, courseId: true, issuedAt: true },
});

// Create a Set of courseIds that have certificates
const courseIdsWithCerts = new Set(
  userCertificates.map((cert) => cert.courseId)
);

// Add hasCertificate field
const transformedEnrollments = enrollments.map((enrollment: any) => ({
  ...enrollment,
  hasCertificate: courseIdsWithCerts.has(enrollment.courseId),
}));
```

#### **Frontend My Courses**

- **File:** `frontend/src/pages/my-courses.tsx`
- **Logic:** Show certificate button only if `enrollment.hasCertificate === true`

```typescript
{
  enrollment.hasCertificate && (
    <button onClick={() => handleShowCertificate(enrollment)} className="...">
      📜 Unduh Sertifikat
    </button>
  );
}
```

---

## 🔄 **Data Migration - Fix Old Data**

### Problem

Courses completed **before** the 80% logic update had:

- ✅ 100% progress
- ✅ Quiz score ≥80%
- ❌ `isPerfectScore = false` (old logic required 100%)
- ❌ No certificate in database

### Solution Script

**File:** `frontend/fix-certificates-data.js`

**What it does:**

1. Update `isPerfectScore = true` for all quiz attempts with score ≥80%
2. Generate missing certificates for completed courses with passing scores

**Run once:**

```bash
cd frontend
node fix-certificates-data.js
```

**Results:**

```
✅ Updated Quiz Attempt #15: 9/10 (90%) -> isPerfectScore = true
✅ Updated Quiz Attempt #16: 9/10 (90%) -> isPerfectScore = true
✅ Updated Quiz Attempt #19: 8/10 (80%) -> isPerfectScore = true

📊 Summary:
   Total Quiz Attempts: 19
   Updated: 3
   Already Correct: 16

🎓 Generating missing certificates...
🎓 Created certificate for User 9, Course: "Respon Cepat Insiden Sehari-Hari"
🎓 Created certificate for User 10, Course: "Etika & Keamanan Media Sosial"

✅ Done! Created 2 new certificates.
```

---

## 📊 **Certificate Flow**

```
User completes quiz
       ↓
Submit quiz (POST /api/quiz-attempts/submit)
       ↓
Calculate score & isPerfectScore (≥80%)
       ↓
Save quiz attempt to database
       ↓
[IF score ≥ 80%]
       ↓
Auto-call generateCertificate()
       ↓
POST /api/certificates/generate
       ↓
Validate: enrollment exists, score ≥ 80%, no duplicate
       ↓
Create certificate in database
       ↓
Show certificate modal to user
       ↓
[User goes to My Courses]
       ↓
API /enrollments/me fetches certificates
       ↓
Add hasCertificate field to enrollments
       ↓
Show "Unduh Sertifikat" button if hasCertificate === true
```

---

## 🧪 **Testing Checklist**

### Scenario 1: New User Takes Quiz

- [ ] User enrolls in course
- [ ] User completes all chapters (100% progress)
- [ ] User takes quiz and gets **8/10 (80%)**
- [ ] ✅ Certificate auto-generated
- [ ] ✅ Certificate modal shows
- [ ] ✅ Certificate button appears in My Courses

### Scenario 2: User Fails Quiz

- [ ] User takes quiz and gets **6/10 (60%)**
- [ ] ❌ No certificate generated
- [ ] ✅ "Coba Lagi" button shows (with 10min cooldown)
- [ ] ❌ No certificate button in My Courses

### Scenario 3: User Retakes Quiz

- [ ] User failed first attempt (60%)
- [ ] Wait 10 minutes cooldown
- [ ] User retakes quiz and gets **9/10 (90%)**
- [ ] ✅ Certificate auto-generated
- [ ] ✅ Certificate button now appears in My Courses

### Scenario 4: Old Completed Course

- [ ] Course was completed before 80% logic update
- [ ] Run `node fix-certificates-data.js`
- [ ] ✅ isPerfectScore updated in database
- [ ] ✅ Certificate generated for qualifying courses
- [ ] ✅ Certificate button appears in My Courses

---

## 📁 **Files Modified**

### Backend API

1. `frontend/src/pages/api/certificates/generate.ts` - 80% passing logic
2. `frontend/src/pages/api/quiz-attempts/submit.ts` - isPerfectScore calculation
3. `frontend/src/pages/api/quiz-attempts/status.ts` - Comments updated
4. `frontend/src/pages/api/enrollments/me.ts` - Add hasCertificate field

### Frontend Pages

1. `frontend/src/pages/courses/[courseId]/index.tsx` - Auto certificate generation
2. `frontend/src/pages/my-courses.tsx` - Certificate button display

### Migration Scripts

1. `frontend/fix-certificates-data.js` - Fix old data (run once)
2. `frontend/check-certs.js` - Verify certificates (debug tool)

---

## 🚀 **Deployment Steps**

1. **Deploy Code Changes**

   ```bash
   cd frontend
   npm run build
   npm run dev  # or pm2 restart
   ```

2. **Run Data Migration (ONE TIME ONLY)**

   ```bash
   node fix-certificates-data.js
   ```

3. **Verify**

   ```bash
   node check-certs.js
   ```

4. **Test in Browser**
   - Login as user with completed courses
   - Go to My Courses
   - Verify certificate buttons appear correctly

---

## ✅ **Success Criteria**

- ✅ Certificate auto-generates when quiz score ≥80%
- ✅ Certificate button shows in My Courses only when certificate exists
- ✅ No certificate button for courses with score <80%
- ✅ No certificate button for courses not completed
- ✅ Old completed courses (before fix) now have certificates
- ✅ No manual "Fix Certificate" button needed

---

## 📝 **Notes**

- **Passing Score:** 80% (8 correct answers out of 10 questions)
- **Cooldown Period:** 10 minutes for retries when score <80%
- **Quiz Timer:** 300s (5min), 240s (4min), 180s (3min) based on difficulty
- **Certificate Generation:** Fully automatic, no user action needed
- **Data Migration:** Already completed, no need to run again

---

**Last Updated:** October 8, 2025  
**Status:** ✅ Production Ready
