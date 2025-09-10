const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createCyberSecurityBasicsCourse() {
  try {
    console.log('🚀 Creating new course: Dasar-Dasar Keamanan Siber...');

    // Create the main course
    const course = await prisma.course.create({
      data: {
        title: 'Dasar-Dasar Keamanan Siber',
        description: 'Kursus fundamental tentang dasar-dasar cybersecurity untuk TNI AU, mencakup definisi, jenis ancaman, dan prinsip CIA Triad.',
        level: 'Dasar',
        duration: '6 jam'
      }
    });

    console.log(`✅ Course created: ${course.title} (ID: ${course.id})`);

    // Chapter 1: Definisi Cybersecurity & Relevansinya bagi TNI AU
    const chapter1 = await prisma.chapter.create({
      data: {
        courseId: course.id,
        title: 'Definisi Cybersecurity & Relevansinya bagi TNI AU',
        content: `# Definisi Cybersecurity & Relevansinya bagi TNI AU

## Pengertian Cybersecurity

Cybersecurity adalah semua langkah dan sistem yang digunakan untuk melindungi komputer, jaringan, perangkat, dan data dari serangan atau akses ilegal.

## 🔹 Analogi Sehari-hari

Bayangkan rumah prajurit. Ada pagar, kunci pintu, CCTV, dan satpam. Semua itu bukan hanya melindungi harta benda, tapi juga keselamatan keluarga. Dalam dunia digital, pagar & kunci itu adalah password, enkripsi, dan firewall, sementara CCTV adalah monitoring sistem, dan satpam adalah satuan siber TNI AU.

## 🔹 Mengapa Penting bagi TNI AU

• **Tanpa pengamanan siber**, dokumen operasi bisa bocor seperti "peta rumah" yang jatuh ke tangan pencuri.

• **Serangan siber** bisa melumpuhkan radar, komunikasi pesawat, atau sistem komando, sama berbahayanya dengan sabotase fisik di lapangan.

• **Keluarga prajurit** bisa jadi celah — satu unggahan foto lokasi rumah dinas bisa dimanfaatkan pihak lawan untuk melacak.

## ⚠️ Akibat Jika Diabaikan

• **Prajurit bisa terkena sanksi disiplin** karena lalai menjaga data.

• **Institusi kehilangan kepercayaan publik** karena kebocoran informasi.

• **Nyawa rekan prajurit dalam operasi** bisa terancam akibat bocornya data misi.

---

**Kesimpulan:** Cybersecurity bukan hanya urusan IT, tetapi tanggung jawab setiap anggota TNI AU untuk menjaga keamanan nasional.`,
        order: 1,
        videoUrl: null
      }
    });

    // Chapter 2: Jenis Ancaman Siber Utama
    const chapter2 = await prisma.chapter.create({
      data: {
        courseId: course.id,
        title: 'Jenis Ancaman Siber Utama',
        content: `# Jenis Ancaman Siber Utama

## 1. 🦠 Malware (Malicious Software)

**Definisi:** Perangkat lunak berbahaya yang menyusup tanpa izin.

**Contoh sehari-hari:** File bajakan yang diunduh di laptop anak prajurit ternyata membawa virus.

**Akibat bagi prajurit:** Laptop/HP bisa terkunci (ransomware), data operasi hilang, bahkan perangkat bisa dijadikan "mata-mata" untuk merekam aktivitas.

## 2. 🎣 Phishing

**Definisi:** Penipuan digital yang berpura-pura menjadi pihak resmi.

**Contoh sehari-hari:** Email mengaku dari "Bagian Personel" meminta prajurit login di portal palsu.

**Akibat bagi prajurit:** Password bocor, akun dinas diambil alih, data operasi terbuka.

## 3. 🎭 Social Engineering

**Definisi:** Manipulasi psikologis agar korban percaya.

**Contoh sehari-hari:** Penelpon mengaku sebagai komandan, meminta data anggota lewat telepon.

**Akibat bagi prajurit:** Data pribadi anggota bocor, bahkan bisa dipakai untuk penipuan atau pemerasan.

## 4. 🕵️ Man-in-the-Middle (MitM)

**Definisi:** Penyerang menyusup di antara komunikasi.

**Contoh sehari-hari:** Prajurit pakai WiFi gratis di luar negeri, ternyata semua pesan WA dan email disadap.

**Akibat bagi prajurit:** Data misi, percakapan, dan koordinasi operasi bisa terbaca pihak lawan.

## 5. 🌊 Distributed Denial of Service (DDoS)

**Definisi:** Serangan dengan membanjiri server agar tidak bisa digunakan.

**Contoh sehari-hari:** Seperti jalan menuju pangkalan sengaja dipenuhi kendaraan sampah sehingga macet total.

**Akibat bagi TNI AU:** Website resmi lumpuh, komunikasi radar macet, atau portal internal tidak bisa dipakai saat darurat.

---

**Ingat:** Mengenali jenis ancaman adalah langkah pertama untuk melindungi diri dan institusi.`,
        order: 2,
        videoUrl: null
      }
    });

    // Chapter 3: Prinsip Dasar Cybersecurity - CIA Triad
    const chapter3 = await prisma.chapter.create({
      data: {
        courseId: course.id,
        title: 'Prinsip Dasar Cybersecurity: CIA Triad',
        content: `# Prinsip Dasar Cybersecurity: CIA Triad

CIA Triad adalah tiga pilar utama dalam cybersecurity yang harus selalu dijaga.

## 1. 🔒 Confidentiality (Kerahasiaan)

**Definisi:** Hanya orang yang berhak yang boleh tahu.

**Analogi:** Loker pribadi prajurit yang hanya bisa dibuka dengan kunci khusus.

**Contoh salah:** Prajurit menyimpan password di catatan HP → kalau HP hilang, semua data terbuka.

**Cara menjaga:**
- Gunakan password yang kuat dan unik
- Jangan berbagi akses dengan orang lain
- Enkripsi data sensitif

## 2. ✅ Integrity (Integritas)

**Definisi:** Data tidak boleh diubah atau dirusak tanpa izin.

**Analogi:** Catatan logistik senjata — jika seseorang mengubah jumlah peluru, operasi bisa kacau.

**Contoh salah:** Malware mengubah laporan jam terbang pesawat → bisa membahayakan keselamatan penerbangan.

**Cara menjaga:**
- Verifikasi keaslian data secara berkala
- Gunakan digital signature
- Backup data secara teratur

## 3. ⚡ Availability (Ketersediaan)

**Definisi:** Data/sistem harus selalu siap saat dibutuhkan.

**Analogi:** Radar pertahanan harus selalu hidup seperti listrik di rumah sakit.

**Contoh salah:** Server lumpuh karena DDoS → komunikasi operasi terganggu → misi bisa gagal.

**Cara menjaga:**
- Sistem backup dan redundansi
- Monitoring 24/7
- Disaster recovery plan

---

**CIA Triad dalam Praktik TNI AU:**
- **Confidentiality:** Data misi hanya untuk tim yang berwenang
- **Integrity:** Laporan operasi harus akurat dan tidak dimanipulasi  
- **Availability:** Sistem komunikasi harus siap kapan saja diperlukan

**Kesimpulan:** Ketiga prinsip CIA harus diterapkan secara bersamaan untuk cybersecurity yang efektif.`,
        order: 3,
        videoUrl: null
      }
    });

    console.log('✅ All chapters created successfully');

    // Create Quiz Questions
    const quizQuestions = [
      {
        question: 'Cybersecurity pada dasarnya bertujuan untuk …',
        options: [
          'Menyimpan data di media sosial',
          'Melindungi sistem dan data dari serangan digital',
          'Membuat jaringan lebih cepat',
          'Mengurangi biaya perangkat elektronik'
        ],
        answer: 1 // index 1 = option b (correct answer)
      },
      {
        question: 'Mengapa cybersecurity penting bagi TNI AU?',
        options: [
          'Agar prajurit bisa menggunakan WiFi publik gratis',
          'Untuk melindungi data operasi & komunikasi militer',
          'Supaya media sosial TNI AU lebih populer',
          'Untuk memudahkan keluarga prajurit berhubungan'
        ],
        answer: 1
      },
      {
        question: 'Analogi yang tepat untuk password kuat adalah …',
        options: [
          'Pintu rumah yang terbuka',
          'Pagar rumah yang rusak',
          'Kunci ganda pada pintu rumah',
          'Lampu halaman yang mati'
        ],
        answer: 2
      },
      {
        question: 'Malware dapat masuk ke sistem melalui …',
        options: [
          'USB asing yang dicolok tanpa diperiksa',
          'Alat komunikasi resmi dinas',
          'Antivirus terbaru',
          'VPN militer'
        ],
        answer: 0
      },
      {
        question: 'Jenis serangan yang memanfaatkan psikologi manusia agar mau memberikan data disebut …',
        options: [
          'DDoS',
          'Phishing',
          'Social Engineering',
          'MitM'
        ],
        answer: 2
      },
      {
        question: 'Contoh nyata serangan Man-in-the-Middle (MitM) adalah …',
        options: [
          'Menggunakan USB resmi dinas',
          'Login ke email melalui WiFi publik yang disadap',
          'Menggunakan password unik',
          'Menyimpan data di server terenkripsi'
        ],
        answer: 1
      },
      {
        question: 'Serangan DDoS biasanya berdampak pada …',
        options: [
          'Perubahan data rahasia',
          'Lumpuhnya server/layanan karena trafik palsu',
          'Pencurian identitas',
          'Penggunaan USB ilegal'
        ],
        answer: 1
      },
      {
        question: 'Dalam prinsip CIA, Confidentiality berarti …',
        options: [
          'Data harus selalu tersedia',
          'Data hanya boleh diakses pihak berwenang',
          'Data tidak boleh diubah sembarangan',
          'Data harus dicetak dan disimpan di brankas'
        ],
        answer: 1
      },
      {
        question: 'Integrity dalam cybersecurity berarti …',
        options: [
          'Menjaga data agar tetap utuh dan tidak dimodifikasi',
          'Menyembunyikan data agar tidak bisa dibaca',
          'Membuka akses seluas-luasnya',
          'Menghapus data lama secara rutin'
        ],
        answer: 0
      },
      {
        question: 'Availability sangat penting karena …',
        options: [
          'Data bisa diakses siapa saja',
          'Sistem harus selalu tersedia saat dibutuhkan',
          'Data operasi boleh dibocorkan jika darurat',
          'Password tidak perlu diganti'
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
    console.log('📚 Course: Dasar-Dasar Keamanan Siber');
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

createCyberSecurityBasicsCourse();
