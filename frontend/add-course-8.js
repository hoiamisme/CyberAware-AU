const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function addCourse8() {
  try {
    console.log('🚀 Menambahkan Kursus 8: Literasi Digital & Sikap Bijak Online...');

    // 1. Buat kursus baru
    const course = await prisma.course.create({
      data: {
        title: 'Literasi Digital & Sikap Bijak Online',
        description: 'Memahami risiko digital seperti judi online, pinjol ilegal, investasi bodong, serta menerapkan budaya cek fakta dan memahami aturan hukum dasar (UU ITE & UU PDP)',
        level: 'Intermediate',
        duration: '3 jam',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    console.log(`✅ Kursus dibuat dengan ID: ${course.id}`);

    // 2. Buat 4 chapters
    const chapters = [
      {
        title: 'Hindari Judi Online & Pinjol Ilegal',
        content: `
**Risiko Judi Online & Pinjol Ilegal**

Judi online dan pinjol ilegal sering membawa kerugian finansial langsung (uang hilang), pelanggaran privasi (data disalahgunakan), dan risiko hukum/komersial (termasuk ancaman penagihan yang melanggar hukum). Situs/akun perjudian ilegal dan aplikasi pinjol abal-abal juga sering menyebarkan data klien ke pihak ketiga atau menagih secara agresif.

**Cara Kerja & Tanda Bahaya**

**Judi Online:**
- Tawaran "menang besar cepat"
- Domain/akun baru tanpa reputasi
- Iklan agresif di medsos atau grup chat
- Persyaratan verifikasi lemah namun meminta deposit instan

**Pinjol Ilegal:**
- Tidak mencantumkan izin/resmi
- Bunga/pemungutan biaya yang tidak jelas
- Menuntut akses penuh ke kontak/galeri HP
- Menagih lewat ancaman atau penyebaran data ketika cicilan telat

**Langkah Praktis (jika ketemu/ditawarkan):**
1. Jangan buka link atau daftar
2. Cek legalitas: untuk pinjaman, periksa daftar fintech lending berizin di OJK
3. Jika menemukan iklan pinjol/penawaran judi di medsos → laporkan ke platform & ke Kominfo (Aduan Konten) / OJK sesuai arahan

**✅ DO:**
- Periksa izin/legalitas pada situs atau aplikasi (cek OJK untuk pinjol yang mengaku "fintech lending")
- Laporkan iklan/akun mencurigakan ke platform & ke instansi terkait (Kominfo/OJK)

**❌ DON'T:**
- Jangan transfer uang atau berikan data sensitif (KTP, akses SMS/OTP) pada aplikasi/akun yang tidak jelas legalitasnya
- Jangan menginstal APK dari sumber luar untuk "akses cepat" ke layanan pinjol atau judi
        `,
        order: 1,
      },
      {
        title: 'Jangan Mudah Tergiur Investasi Bodong',
        content: `
**Bahaya Investasi Bodong**

Investasi bodong (skema Ponzi, platform palsu, aplikasi "robot trading" yang menjanjikan keuntungan tinggi tanpa risiko) sering menarget orang yang ingin "cepat untung". Kerugian bisa total — modal hilang dan penipu menghilang.

**Tanda Investasi Berisiko/Ilegal**

- Janji return besar &/atau pasti (mis. "profit 20% per minggu") — tanda klasik investasi palsu
- Desakan untuk "deposit sekarang" atau sistem referral yang memaksa rekrut baru
- Tidak ada informasi legal/izin atau alamat kantor nyata
- Kesulitan menarik dana (withdrawal ditunda, ada biaya tak wajar)

**Cara Verifikasi & Langkah Aman**

1. **Cek ke OJK** — OJK menyediakan daftar entitas jasa keuangan & fintech yang berizin; pastikan penawar terdaftar
2. **Untuk instrumen tertentu** (mis. komoditas/derivatif/crypto), periksa regulator terkait (Bappebti untuk beberapa aset kripto/komoditas)
3. **Minta dokumen resmi:** prospektus, NPWP perusahaan, izin usaha, nomor registrasi OJK. Kalau penawar menolak atau memberi jawaban kabur → hindari
4. **Jangan tergesa-gesa:** investor yang baik selalu membaca kontrak, memeriksa testimoni independen, dan tidak menaruh seluruh modal di satu instrumen

**✅ DO:**
- Periksa daftar entitas terdaftar di OJK dan/atau Bappebti tergantung produk
- Minta bukti legalitas & review independen sebelum setor modal

**❌ DON'T:**
- Jangan percaya "jaminan" keuntungan tanpa dokumen/legalitas
- Jangan kirim uang ke rekening pribadi atau platform yang tidak punya izin
        `,
        order: 2,
      },
      {
        title: 'Pahami Aturan Hukum Dasar (UU ITE & UU PDP)',
        content: `
**UU ITE (Singkat)**

UU ITE mengatur penggunaan informasi elektronik dan transaksi elektronik—termasuk ketentuan terkait penyebaran konten, penipuan online, dan tindakan yang merugikan lewat media elektronik. Undang-undang ini telah diperbarui dan mengalami perubahan, sehingga penting mengacu pada teks undang-undang terbaru untuk detail.

**Implikasi Praktis:**
- Menyebarkan konten fitnah, ancaman, atau penipuan lewat internet bisa berujung pada tuntutan pidana/perdata sesuai ketentuan
- Untuk pengguna sehari-hari: hindari menyebarkan konten yang belum diverifikasi, jangan gunakan media digital untuk ancaman/penipuan

**UU PDP (Perlindungan Data Pribadi) (Singkat)**

UU PDP mengatur hak subjek data, kewajiban pengendali/prosesor data, dan prinsip pemrosesan data (keamanan, tujuan, legalitas). UU ini memberi landasan bagi hak untuk akses, perbaikan, penghapusan data pribadi, dan kewajiban pihak yang memproses data untuk melindunginya.

**Implikasi Praktis:**
- Jangan meminta atau menyebarkan data pribadi orang lain tanpa izin
- Organisasi yang memproses data harus melakukan perlindungan sesuai aturan (mis. enkripsi, pembatasan akses)
- Jika merasa data pribadi disalahgunakan, ada hak untuk mengadu ke mekanisme resmi sesuai UU PDP

**Poin Penting:**
- **UU ITE:** Mengatur konten digital dan transaksi elektronik
- **UU PDP:** Melindungi data pribadi dan mengatur pemrosesannya
- Keduanya memberikan landasan hukum untuk beraktivitas digital yang aman dan bertanggung jawab
        `,
        order: 3,
      },
      {
        title: 'Terapkan Budaya Cek Fakta Sebelum Menyebar',
        content: `
**Pentingnya Cek Fakta**

Hoaks/disinformasi sering menyebar cepat; menyebarkannya memperbesar dampak (kebingungan publik, panik, reputasi rusak). Membiasakan cek fakta mengurangi risiko ikut mempromosikan informasi salah.

**Langkah Praktis Cek Fakta (Langkah Demi Langkah)**

1. **Periksa sumber:** Siapa yang menulis? Situs resmi atau akun anonim?
2. **Tanggal & konteks:** Apakah konten lama yang diputar ulang? Apakah konteksnya dipelintir?
3. **Cross-check:** Cari berita serupa di outlet media terpercaya atau situs fact-check (mis. TurnBackHoax / Mafindo, CekFakta)
4. **Reverse image search:** Gunakan Google Images / TinEye untuk cek asal foto/video
5. **Periksa klaim numerik/statistik:** Cari sumber data asli (mis. BPS, kementerian terkait)
6. **Kalau ragu → jangan sebar:** beri label "belum terverifikasi" jika perlu sambil menunggu konfirmasi resmi

**Situs & Alat Praktis (Indonesia):**
- TurnBackHoax (Mafindo)
- CekFakta
- Portal/kanal resmi pemerintah
- Google Reverse Image

**✅ DO:**
- Selalu cross-check klaim penting ke sumber resmi atau situs pemeriksa fakta sebelum membagikan
- Ajarkan keluarga/teman: "tahan sebarkan → cek sumber → baru share"

**❌ DON'T:**
- Jangan menyebarkan screenshot tanpa mengecek sumber aslinya
- Jangan percaya judul sensasional tanpa membaca isi & memeriksa kebenarannya
        `,
        order: 4,
      },
    ];

    for (const chapterData of chapters) {
      const chapter = await prisma.chapter.create({
        data: {
          ...chapterData,
          courseId: course.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
      console.log(`📚 Chapter "${chapter.title}" dibuat dengan ID: ${chapter.id}`);
    }

    // 3. Buat kuis dengan 10 soal
    console.log('🔀 Membuat 10 soal kuis...');

    // 4. Buat 10 soal kuis
    const questions = [
      {
        question: 'Mana tanda paling mencurigakan dari tawaran investasi?',
        options: [
          'Menjelaskan risiko investasi secara jelas',
          'Menjanjikan keuntungan tinggi pasti tanpa risiko',
          'Menyertakan prospektus dan nomor izin',
          'Memungkinkan penarikan dana kapan saja'
        ],
        answer: 1, // index 1 = jawaban b
      },
      {
        question: 'Jika sebuah aplikasi pinjaman meminta akses penuh ke kontak, galeri, dan SMS, tindakan yang paling aman adalah…',
        options: [
          'Memberikan akses agar pinjaman cepat cair',
          'Menolak, verifikasi legalitas, dan cek izin OJK terlebih dahulu',
          'Mengirim screenshot KTP ke grup publik',
          'Menginstal aplikasi versi APK dari link pihak ketiga'
        ],
        answer: 1,
      },
      {
        question: 'Untuk memeriksa apakah sebuah perusahaan investasi terdaftar dan diawasi di Indonesia, tempat pertama yang harus dicek adalah…',
        options: [
          'Akun Instagram perusahaan',
          'Website OJK / daftar entitas berizin',
          'Grup WhatsApp pengguna',
          'Halaman komentar di toko aplikasi'
        ],
        answer: 1,
      },
      {
        question: 'Ciri khas judi online ilegal yang membahayakan adalah…',
        options: [
          'Memiliki alamat kantor fisik jelas dan berizin',
          'Janji "menang besar cepat" dan sistem deposit instan tanpa regulasi',
          'Menyediakan laporan transaksi lengkap untuk pengguna',
          'Diawasi oleh lembaga resmi'
        ],
        answer: 1,
      },
      {
        question: 'UU PDP (Perlindungan Data Pribadi) terutama mengatur…',
        options: [
          'Kebijakan moneter bank sentral',
          'Hak subjek data dan kewajiban pengendali data dalam pemrosesan data pribadi',
          'Peraturan lalu lintas digital',
          'Tarif pajak e-commerce'
        ],
        answer: 1,
      },
      {
        question: 'UU ITE secara umum mengatur…',
        options: [
          'Informasi dan transaksi elektronik, termasuk sanksi untuk penyalahgunaan media digital',
          'Kegiatan pertanian dan perikanan',
          'Standar keamanan perangkat keras komputer',
          'Waktu buka/tutup bank'
        ],
        answer: 0,
      },
      {
        question: 'Jika menerima berita sensasional dari grup keluarga, langkah paling bijak adalah…',
        options: [
          'Langsung forward ke semua kontak agar cepat diketahui',
          'Cek fakta ke situs pemeriksa fakta atau sumber resmi sebelum menyebarkan',
          'Mengedit berita agar lebih menarik',
          'Mengabaikannya sekaligus menghapus semua chat grup'
        ],
        answer: 1,
      },
      {
        question: 'Tanda umum investasi bodong termasuk…',
        options: [
          'Transparansi tentang legalitas & risiko',
          'Mekanisme referral yang memaksa rekrut orang baru untuk mendapat keuntungan',
          'Ada prospektus resmi dan audit eksternal',
          'Dapat ditarik kapan saja tanpa biaya tersembunyi'
        ],
        answer: 1,
      },
      {
        question: 'Jika menemukan akun judi atau pinjol ilegal beriklan di media sosial, Anda sebaiknya…',
        options: [
          'Ikut daftar untuk mencoba peruntungan',
          'Laporkan ke platform media sosial dan ke Kominfo/OJK sesuai petunjuk pelaporan',
          'Mengabaikannya karena bukan urusan saya',
          'Menyarankan teman ikut agar dapat diskon'
        ],
        answer: 1,
      },
      {
        question: 'Alasan utama "cek fakta" sebelum share adalah…',
        options: [
          'Agar terlihat lebih cepat membagikan informasi',
          'Untuk mengurangi penyebaran hoaks, menjaga reputasi, dan melindungi publik dari informasi salah',
          'Supaya chat grup penuh notifikasi',
          'Agar dapat komentar lucu dari follower'
        ],
        answer: 1,
      },
    ];

    for (const questionData of questions) {
      const quiz = await prisma.quiz.create({
        data: {
          question: questionData.question,
          answer: questionData.answer,
          courseId: course.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // Buat options untuk setiap soal
      for (let i = 0; i < questionData.options.length; i++) {
        await prisma.quizOption.create({
          data: {
            text: questionData.options[i],
            order: i,
            quizId: quiz.id,
          },
        });
      }

      console.log(`❓ Soal "${questionData.question.substring(0, 50)}..." dibuat dengan ID: ${quiz.id}`);
    }

    console.log('\n🎉 BERHASIL!');
    console.log(`📚 Kursus: "${course.title}"`);
    console.log(`📖 Chapters: ${chapters.length} bab`);
    console.log(`❓ Kuis: ${questions.length} soal`);
    console.log(`🔗 Course ID: ${course.id}`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addCourse8();
