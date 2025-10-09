# Panduan Update Register.tsx untuk Security Questions

## 🎯 Tujuan

Menambahkan 3 Security Questions pada form registrasi untuk fitur password recovery.

## 📋 Perubahan yang Diperlukan

### 1. Import Security Questions Utility

**Lokasi:** Baris 9 (setelah import useAuth)

**Tambahkan:**

```typescript
import {
  SECURITY_QUESTIONS,
  validateSecurityAnswer,
} from "../utils/securityQuestions";
```

**Hasil akhir:**

```typescript
import { useAuth } from "../contexts/AuthContext";
import {
  SECURITY_QUESTIONS,
  validateSecurityAnswer,
} from "../utils/securityQuestions";
```

---

### 2. Tambah Security Questions ke FormData State

**Lokasi:** Baris 12-18 (dalam `useState` formData)

**Dari:**

```typescript
const [formData, setFormData] = useState({
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  rank: "",
  unit: "",
});
```

**Menjadi:**

```typescript
const [formData, setFormData] = useState({
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  rank: "",
  unit: "",
  securityQuestion1: "",
  securityAnswer1: "",
  securityQuestion2: "",
  securityAnswer2: "",
  securityQuestion3: "",
  securityAnswer3: "",
});
```

---

### 3. Update Validasi Form

**Lokasi:** Dalam function `validateForm()` (sekitar baris 76-84)

**Tambahkan SEBELUM "// Captcha validation":**

```typescript
// Security Questions Validation
if (
  !formData.securityQuestion1 ||
  !formData.securityQuestion2 ||
  !formData.securityQuestion3
) {
  setError("Pilih 3 pertanyaan keamanan yang berbeda");
  return false;
}

// Check for duplicate questions
const questions = [
  formData.securityQuestion1,
  formData.securityQuestion2,
  formData.securityQuestion3,
];
const uniqueQuestions = new Set(questions);
if (uniqueQuestions.size !== 3) {
  setError("Ketiga pertanyaan keamanan harus berbeda");
  return false;
}

// Validate security answers
const answer1Valid = validateSecurityAnswer(formData.securityAnswer1);
const answer2Valid = validateSecurityAnswer(formData.securityAnswer2);
const answer3Valid = validateSecurityAnswer(formData.securityAnswer3);

if (!answer1Valid.valid) {
  setError(`Jawaban 1: ${answer1Valid.message}`);
  return false;
}
if (!answer2Valid.valid) {
  setError(`Jawaban 2: ${answer2Valid.message}`);
  return false;
}
if (!answer3Valid.valid) {
  setError(`Jawaban 3: ${answer3Valid.message}`);
  return false;
}
```

---

### 4. Update API Call untuk Mengirim Security Questions

**Lokasi:** Dalam function `handleSubmit` (sekitar baris 102-108)

**Dari:**

```typescript
const response = await apiFetch("/auth/register", {
  method: "POST",
  body: JSON.stringify({
    name: formData.name,
    email: formData.email,
    password: formData.password,
    rank: formData.rank,
    unit: formData.unit,
  }),
});
```

**Menjadi:**

```typescript
const response = await apiFetch("/auth/register", {
  method: "POST",
  body: JSON.stringify({
    name: formData.name,
    email: formData.email,
    password: formData.password,
    rank: formData.rank,
    unit: formData.unit,
    securityQuestion1: formData.securityQuestion1,
    securityAnswer1: formData.securityAnswer1,
    securityQuestion2: formData.securityQuestion2,
    securityAnswer2: formData.securityAnswer2,
    securityQuestion3: formData.securityQuestion3,
    securityAnswer3: formData.securityAnswer3,
  }),
});
```

---

### 5. Tambah UI untuk Security Questions

**Lokasi:** Setelah field "Unit/Satuan" dan SEBELUM "Password Section" (sekitar baris 390)

**Tambahkan section baru:**

```tsx
{
  /* Security Questions Section */
}
<div className="col-span-2 mt-4">
  <div className="backdrop-blur-sm bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-400/30 rounded-2xl p-6 mb-6">
    <div className="flex items-center mb-3">
      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center mr-3">
        <span className="text-white text-lg">🔐</span>
      </div>
      <h3 className="font-bold text-yellow-300 text-xl">Pertanyaan Keamanan</h3>
    </div>
    <p className="text-gray-200 text-sm leading-relaxed mb-4">
      Pilih 3 pertanyaan berbeda dan jawab dengan benar. Jawaban ini akan
      digunakan untuk pemulihan password jika lupa.
    </p>
  </div>

  {/* Question 1 */}
  <div className="grid md:grid-cols-2 gap-6 mb-6">
    <div className="group">
      <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
        <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-pulse"></span>
        Pertanyaan Keamanan 1 *
      </label>
      <div className="relative">
        <select
          name="securityQuestion1"
          value={formData.securityQuestion1}
          onChange={handleChange}
          className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-yellow-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm appearance-none text-base"
          required
        >
          <option value="" className="bg-gray-800">
            Pilih Pertanyaan 1
          </option>
          {SECURITY_QUESTIONS.map((q, idx) => (
            <option key={idx} value={q} className="bg-gray-800">
              {q}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg
            className="w-5 h-5 text-purple-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>

    <div className="group">
      <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
        <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-pulse"></span>
        Jawaban 1 *
      </label>
      <input
        type="text"
        name="securityAnswer1"
        value={formData.securityAnswer1}
        onChange={handleChange}
        className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-yellow-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base"
        placeholder="Jawaban Anda (2-100 karakter)"
        required
      />
    </div>
  </div>

  {/* Question 2 */}
  <div className="grid md:grid-cols-2 gap-6 mb-6">
    <div className="group">
      <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
        <span className="w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></span>
        Pertanyaan Keamanan 2 *
      </label>
      <div className="relative">
        <select
          name="securityQuestion2"
          value={formData.securityQuestion2}
          onChange={handleChange}
          className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-orange-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm appearance-none text-base"
          required
        >
          <option value="" className="bg-gray-800">
            Pilih Pertanyaan 2
          </option>
          {SECURITY_QUESTIONS.map((q, idx) => (
            <option key={idx} value={q} className="bg-gray-800">
              {q}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg
            className="w-5 h-5 text-purple-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>

    <div className="group">
      <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
        <span className="w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></span>
        Jawaban 2 *
      </label>
      <input
        type="text"
        name="securityAnswer2"
        value={formData.securityAnswer2}
        onChange={handleChange}
        className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-orange-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base"
        placeholder="Jawaban Anda (2-100 karakter)"
        required
      />
    </div>
  </div>

  {/* Question 3 */}
  <div className="grid md:grid-cols-2 gap-6">
    <div className="group">
      <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
        <span className="w-2 h-2 bg-pink-400 rounded-full mr-2 animate-pulse"></span>
        Pertanyaan Keamanan 3 *
      </label>
      <div className="relative">
        <select
          name="securityQuestion3"
          value={formData.securityQuestion3}
          onChange={handleChange}
          className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-pink-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm appearance-none text-base"
          required
        >
          <option value="" className="bg-gray-800">
            Pilih Pertanyaan 3
          </option>
          {SECURITY_QUESTIONS.map((q, idx) => (
            <option key={idx} value={q} className="bg-gray-800">
              {q}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg
            className="w-5 h-5 text-purple-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>

    <div className="group">
      <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
        <span className="w-2 h-2 bg-pink-400 rounded-full mr-2 animate-pulse"></span>
        Jawaban 3 *
      </label>
      <input
        type="text"
        name="securityAnswer3"
        value={formData.securityAnswer3}
        onChange={handleChange}
        className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-pink-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base"
        placeholder="Jawaban Anda (2-100 karakter)"
        required
      />
    </div>
  </div>
</div>;
```

---

## ✅ Checklist Update

- [ ] 1. Tambah import `SECURITY_QUESTIONS` dan `validateSecurityAnswer`
- [ ] 2. Tambah 6 field baru ke `formData` state
- [ ] 3. Tambah validasi security questions di `validateForm()`
- [ ] 4. Tambah 6 field ke API call di `handleSubmit()`
- [ ] 5. Tambah UI section untuk 3 security questions

---

## 🧪 Testing

Setelah update, test dengan:

1. Buka halaman register
2. Isi semua field termasuk 3 security questions
3. Coba pilih pertanyaan yang sama → harus error "Ketiga pertanyaan keamanan harus berbeda"
4. Isi jawaban < 2 karakter → harus error "Jawaban terlalu pendek"
5. Submit form → harus sukses dan redirect ke login

---

## ⚠️ Catatan Penting

- Lokasi baris mungkin sedikit berbeda tergantung versi file Anda
- Gunakan fitur search (Ctrl+F) untuk mencari lokasi yang tepat
- Backup file sudah dibuat di `register.tsx.backup`
- Jika ada error TypeScript, pastikan semua 6 field sudah ditambahkan ke semua tempat (state, validation, API call)
