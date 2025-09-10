const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createIncidentResponseCourse() {
  try {
    console.log('🚀 Creating new course: Respon Cepat Insiden Sehari-Hari...');

    // Create the main course
    const course = await prisma.course.create({
      data: {
        title: 'Respon Cepat Insiden Sehari-Hari',
        description: 'Panduan praktis menghadapi insiden keamanan siber sehari-hari seperti HP hilang, email mencurigakan, dan hoax di grup keluarga dengan langkah-langkah yang tepat.',
        level: 'Dasar',
        duration: '5 jam'
      }
    });

    console.log(`✅ Course created: ${course.title} (ID: ${course.id})`);

    // Chapter 1: Apa yang Harus Dilakukan Kalau HP Hilang
    const chapter1 = await prisma.chapter.create({
      data: {
        courseId: course.id,
        title: 'Apa yang Harus Dilakukan Kalau HP Hilang',
        content: `# Apa yang Harus Dilakukan Kalau HP Hilang

## Mengapa HP Hilang Berbahaya?

HP bukan sekadar alat komunikasi, tetapi "kunci digital" yang menyimpan akun, data pribadi, foto, hingga akses ke perbankan. Jika hilang, risikonya bukan hanya kehilangan fisik, tetapi juga kebocoran data.

## 📱 Langkah Praktis:

### 1. Remote Lock & Find My Device
- Aktifkan fitur "Find My Device" (Android) atau "Find My iPhone" (iOS)
- Kunci perangkat dari jarak jauh agar tidak bisa diakses
- Jika memungkinkan, lakukan remote wipe untuk menghapus data

### 2. Ganti Password Semua Akun Penting
- Email, media sosial, aplikasi perbankan
- Utamakan akun email karena biasanya terhubung dengan akun lain

### 3. Blokir SIM & Laporkan ke Provider
- Hubungi operator untuk menonaktifkan nomor agar tidak disalahgunakan untuk OTP
- Mintalah kartu SIM pengganti dengan nomor yang sama

### 4. Lapor ke Pihak Berwenang
- Jika ada potensi penyalahgunaan serius (mis. dokumen dinas, data kantor)
- Segera laporkan ke pihak keamanan atau atasan

## ✅ DO (Yang Harus Dilakukan):

• **Aktifkan dan gunakan fitur pelacak HP** sebelum hilang
• **Segera ganti password akun** yang terhubung di HP

## ❌ DON'T (Yang Jangan Dilakukan):

• **Jangan menunda pemblokiran SIM** karena bisa dipakai untuk OTP
• **Jangan panik** dan mengabaikan fitur keamanan bawaan perangkat

---

**Ingat:** HP yang hilang bukan hanya masalah fisik, tapi juga keamanan digital yang bisa berdampak jangka panjang.`,
        order: 1,
        videoUrl: null
      }
    });

    // Chapter 2: Langkah Saat Mendapat Email Mencurigakan
    const chapter2 = await prisma.chapter.create({
      data: {
        courseId: course.id,
        title: 'Langkah Saat Mendapat Email Mencurigakan',
        content: `# Langkah Saat Mendapat Email Mencurigakan

## Mengapa Email Mencurigakan Berbahaya?

Email mencurigakan sering digunakan untuk phishing atau penyebaran malware. Tujuannya membuat penerima mengklik link berbahaya atau membuka lampiran palsu.

## 🚨 Tanda Email Mencurigakan:

• **Alamat pengirim tidak sesuai** domain resmi (misal: bankindo-support@gmail.com)
• **Ada link dengan domain aneh**, tidak relevan
• **Bahasa terburu-buru**, ancaman, atau terlalu bagus (hadiah/undian)
• **Lampiran mencurigakan** .exe, .scr, atau dokumen makro

## 📧 Langkah Praktis:

### 1. Jangan Klik Link atau Buka Lampiran
- Abaikan rasa penasaran
- Hover di atas link untuk melihat alamat tujuan sebenarnya

### 2. Laporkan
- Gunakan tombol "Report Phishing" di email
- Lapor ke admin IT jika email terkait kantor

### 3. Hapus Email
- Setelah dilaporkan, hapus agar tidak terklik lagi
- Jangan simpan di folder manapun

### 4. Edukasi Keluarga
- Sampaikan agar anggota keluarga lain juga waspada
- Beri contoh konkret email mencurigakan

## ✅ DO (Yang Harus Dilakukan):

• **Periksa alamat email** & arahkan kursor ke link sebelum klik
• **Laporkan email mencurigakan** sebelum menghapusnya

## ❌ DON'T (Yang Jangan Dilakukan):

• **Jangan pernah membagikan OTP** atau password lewat email
• **Jangan membalas email mencurigakan**, karena akan mengonfirmasi bahwa akun aktif

---

**Prinsip:** Ketika ragu, lebih baik abaikan dan verifikasi melalui saluran resmi.`,
        order: 2,
        videoUrl: null
      }
    });

    // Chapter 3: Cara Menghadapi Hoax di Grup Keluarga
    const chapter3 = await prisma.chapter.create({
      data: {
        courseId: course.id,
        title: 'Cara Menghadapi Hoax di Grup Keluarga',
        content: `# Cara Menghadapi Hoax di Grup Keluarga

## Mengapa Hoax Berbahaya?

Hoax (berita palsu) mudah menyebar lewat WhatsApp atau media sosial, apalagi di grup keluarga. Jika tidak dikendalikan, bisa menimbulkan kepanikan, salah paham, atau memperburuk citra lembaga.

## 🔍 Langkah Praktis:

### 1. Cek Fakta Terlebih Dahulu
- Cari informasi di situs resmi pemerintah
- Gunakan media terpercaya atau fact-checking (cekfakta.com, turnbackhoax)
- Cross-check dengan beberapa sumber

### 2. Verifikasi ke Sumber Resmi
- Jika terkait kebijakan dinas atau keamanan, konfirmasi ke kanal resmi
- Website kementerian, humas TNI/Polri, dll
- Hubungi langsung instansi terkait jika perlu

### 3. Jangan Sebar Ulang Sebelum Pasti Benar
- Jika ragu → lebih baik simpan saja, jangan bagikan
- Ingat prinsip: **"Bijak sebelum sharing"**
- Pertimbangkan dampak jika informasi salah

### 4. Edukasi dengan Sopan
- Ingatkan anggota keluarga secara santun
- Jangan menghakimi atau memarahi
- Berikan alternatif sumber yang benar

## ✅ DO (Yang Harus Dilakukan):

• **Cek fakta di sumber resmi** sebelum percaya/menyebarkan
• **Edukasi anggota keluarga** dengan sabar jika ada hoax

## ❌ DON'T (Yang Jangan Dilakukan):

• **Jangan langsung sebarkan pesan** meski terlihat meyakinkan
• **Jangan berdebat emosional** di grup; arahkan ke sumber resmi saja

---

**Kunci Sukses:** Jadilah filter informasi yang baik untuk keluarga dan lingkungan sekitar.`,
        order: 3,
        videoUrl: null
      }
    });

    console.log('✅ All chapters created successfully');

    // Create Quiz Questions
    const quizQuestions = [
      {
        question: 'Langkah pertama saat HP hilang adalah…',
        options: [
          'Membeli HP baru',
          'Remote lock / cari perangkat dengan Find My Device',
          'Posting di media sosial',
          'Membiarkan saja karena pasti aman'
        ],
        answer: 1
      },
      {
        question: 'Mengapa perlu segera blokir SIM jika HP hilang?',
        options: [
          'Agar nomor bisa dipakai orang lain',
          'Untuk mencegah penyalahgunaan OTP dan telepon palsu',
          'Karena kartu SIM mahal',
          'Supaya baterai awet'
        ],
        answer: 1
      },
      {
        question: 'Setelah HP hilang, akun mana yang paling penting diganti passwordnya?',
        options: [
          'Aplikasi game',
          'Email utama yang terhubung dengan akun lain',
          'Aplikasi musik',
          'Kamera'
        ],
        answer: 1
      },
      {
        question: 'Apa ciri umum email mencurigakan?',
        options: [
          'Menggunakan domain resmi perusahaan',
          'Meminta login lewat link aneh dan menawarkan hadiah',
          'Bahasa jelas, formal, dan profesional',
          'Lampiran berupa PDF resmi dengan tanda tangan digital'
        ],
        answer: 1
      },
      {
        question: 'Apa yang jangan dilakukan ketika menerima email mencurigakan?',
        options: [
          'Laporkan ke admin IT',
          'Klik link atau lampiran tanpa cek',
          'Hapus setelah dilaporkan',
          'Abaikan jika ragu'
        ],
        answer: 1
      },
      {
        question: 'Setelah melaporkan email phishing, tindakan berikutnya adalah…',
        options: [
          'Membagikan email tersebut ke rekan',
          'Menghapus email agar tidak terklik lagi',
          'Menyimpannya di inbox selamanya',
          'Menjawab email untuk memastikan'
        ],
        answer: 1
      },
      {
        question: 'Hoax di grup keluarga biasanya…',
        options: [
          'Selalu benar karena dari keluarga',
          'Berita palsu yang belum diverifikasi kebenarannya',
          'Informasi resmi dari pemerintah',
          'Pesan yang aman untuk disebarkan'
        ],
        answer: 1
      },
      {
        question: 'Apa prinsip utama menghadapi hoax sebelum menyebarkan?',
        options: [
          'Baca cepat lalu sebarkan',
          'Cek fakta & verifikasi ke sumber resmi',
          'Anggap semua berita pasti benar',
          'Tidak usah dipikirkan'
        ],
        answer: 1
      },
      {
        question: 'Jika menemukan hoax di grup keluarga, apa cara terbaik menanganinya?',
        options: [
          'Membalas dengan marah',
          'Diam saja dan biarkan menyebar',
          'Mengingatkan dengan sopan dan beri sumber resmi',
          'Mengeluarkan anggota keluarga dari grup'
        ],
        answer: 2
      },
      {
        question: 'Prinsip umum respon cepat insiden sehari-hari adalah…',
        options: [
          'Panik, hapus semua data',
          'Tenang, cek, lalu bertindak sesuai prosedur',
          'Diamkan saja karena biasanya aman',
          'Langsung posting ke media sosial'
        ],
        answer: 1
      }
    ];

    console.log('📝 Creating quiz questions...');

    for (let i = 0; i < quizQuestions.length; i++) {
      const quizData = quizQuestions[i];
      
      const quiz = await prisma.quiz.create({
        data: {
          courseId: course.id,
          question: quizData.question,
          answer: quizData.answer
        }
      });

      // Create quiz options
      for (let j = 0; j < quizData.options.length; j++) {
        await prisma.quizOption.create({
          data: {
            quizId: quiz.id,
            text: quizData.options[j],
            order: j
          }
        });
      }

      console.log(`  ✅ Quiz ${i + 1}: ${quizData.question.substring(0, 50)}...`);
    }

    console.log('\n🎉 KURSUS BERHASIL DIBUAT!');
    console.log('📚 Course: Respon Cepat Insiden Sehari-Hari');
    console.log('📖 Chapters: 3 bab dengan konten lengkap');
    console.log('📝 Quiz: 10 soal dengan jawaban yang benar');
    console.log(`🔗 Course ID: ${course.id}`);
    console.log('\n🌐 Kursus sekarang tersedia di web aplikasi!');

  } catch (error) {
    console.error('❌ Error creating course:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createIncidentResponseCourse();
