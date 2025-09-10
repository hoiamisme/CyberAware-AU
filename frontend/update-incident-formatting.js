const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updateIncidentResponseFormatting() {
  try {
    console.log('🔧 Updating formatting for Respon Cepat Insiden Sehari-Hari course...');

    // Find the course
    const course = await prisma.course.findFirst({
      where: {
        title: 'Respon Cepat Insiden Sehari-Hari'
      },
      include: {
        chapters: true
      }
    });

    if (!course) {
      console.log('❌ Course not found');
      return;
    }

    console.log(`✅ Found course: ${course.title} (ID: ${course.id})`);

    // Update Chapter 1: HP Hilang
    const chapter1Content = `# Apa yang Harus Dilakukan Kalau HP Hilang

## Mengapa HP Hilang Berbahaya?

HP bukan sekadar alat komunikasi, tetapi "kunci digital" yang menyimpan akun, data pribadi, foto, hingga akses ke perbankan. Jika hilang, risikonya bukan hanya kehilangan fisik, tetapi juga kebocoran data.

## Langkah Praktis:

### 1. Remote Lock & Find My Device

   ○ Aktifkan fitur "Find My Device" (Android) atau "Find My iPhone" (iOS).
   
   ○ Kunci perangkat dari jarak jauh agar tidak bisa diakses.
   
   ○ Jika memungkinkan, lakukan remote wipe untuk menghapus data.

### 2. Ganti Password Semua Akun Penting

   ○ Email, media sosial, aplikasi perbankan.
   
   ○ Utamakan akun email karena biasanya terhubung dengan akun lain.

### 3. Blokir SIM & Laporkan ke Provider

   ○ Hubungi operator untuk menonaktifkan nomor agar tidak disalahgunakan untuk OTP.
   
   ○ Mintalah kartu SIM pengganti dengan nomor yang sama.

### 4. Lapor ke pihak berwenang jika ada data penting

   ○ Jika ada potensi penyalahgunaan serius (mis. dokumen dinas, data kantor), segera laporkan ke pihak keamanan atau atasan.

---

**Ingat:** HP yang hilang bukan hanya masalah fisik, tapi juga keamanan digital yang bisa berdampak jangka panjang.`;

    const chapter1 = course.chapters.find(ch => ch.title.includes('HP Hilang'));
    if (chapter1) {
      await prisma.chapter.update({
        where: { id: chapter1.id },
        data: { content: chapter1Content }
      });
      console.log('✅ Updated Chapter 1: HP Hilang');
    }

    // Update Chapter 2: Email Mencurigakan
    const chapter2Content = `# Langkah Saat Mendapat Email Mencurigakan

## Mengapa Email Mencurigakan Berbahaya?

Email mencurigakan sering digunakan untuk phishing atau penyebaran malware. Tujuannya membuat penerima mengklik link berbahaya atau membuka lampiran palsu.

## Langkah Praktis:

### 1. Jangan Klik Link atau Download Lampiran

   ○ Jangan terburu-buru mengklik, meski terlihat urgent.
   
   ○ Arahkan kursor ke link untuk melihat alamat aslinya tanpa mengklik.
   
   ○ Jika ragu, jangan download file apapun dari email tersebut.

### 2. Cek Keaslian Pengirim

   ○ Periksa alamat email pengirim dengan teliti.
   
   ○ Hubungi pengirim melalui cara lain (telepon/WhatsApp) untuk konfirmasi.
   
   ○ Waspada jika ada typo pada domain email resmi.

### 3. Laporkan ke Admin IT atau Tim Keamanan

   ○ Forward email mencurigakan ke tim IT security.
   
   ○ Jangan hapus email sebelum dilaporkan (untuk investigasi).
   
   ○ Beritahu rekan kerja jika email serupa beredar.

### 4. Setelah Melaporkan

   ○ Pindahkan email ke folder spam atau hapus.
   
   ○ Monitor akun untuk aktivitas mencurigakan.
   
   ○ Update antivirus dan scan komputer jika sudah terlanjur mengklik.

---

**Ingat:** Lebih baik waspada berlebihan daripada menjadi korban phishing.`;

    const chapter2 = course.chapters.find(ch => ch.title.includes('Email Mencurigakan'));
    if (chapter2) {
      await prisma.chapter.update({
        where: { id: chapter2.id },
        data: { content: chapter2Content }
      });
      console.log('✅ Updated Chapter 2: Email Mencurigakan');
    }

    // Update Chapter 3: Hoax di Grup Keluarga
    const chapter3Content = `# Cara Menghadapi Hoax di Grup Keluarga

## Mengapa Hoax Berbahaya di Grup Keluarga?

Hoax di grup keluarga dapat menyebar dengan cepat karena tingkat kepercayaan yang tinggi. Informasi palsu bisa menimbulkan kepanikan, kesalahpahaman, atau bahkan membahayakan kesehatan dan keselamatan keluarga.

## Langkah Praktis:

### 1. Prinsip "Cek Dulu, Baru Share"

   ○ Jangan langsung forward pesan tanpa verifikasi.
   
   ○ Cari sumber informasi yang kredibel untuk mengecek kebenarannya.
   
   ○ Gunakan mesin pencari atau website fact-checking.

### 2. Identifikasi Ciri-Ciri Hoax

   ○ Bahasa yang berlebihan dan menimbulkan kepanikan.
   
   ○ Tidak ada sumber atau sumber yang tidak jelas.
   
   ○ Menggunakan kata-kata seperti "URGENT", "SEBARKAN", "JANGAN SAMPAI TERLAMBAT".

### 3. Cara Merespons Hoax di Grup

   ○ Jangan marahi atau mempermalukan pengirim.
   
   ○ Berikan informasi yang benar dengan sopan dan lampirkan sumbernya.
   
   ○ Ajak anggota grup untuk selalu cek fakta sebelum sharing.

### 4. Edukasi Keluarga

   ○ Ajarkan cara mengecek fakta dengan tools seperti Google atau Cek Fakta.
   
   ○ Buat kesepakatan grup untuk tidak menyebarkan info tanpa verifikasi.
   
   ○ Sharing artikel atau video edukasi tentang bahaya hoax.

---

**Ingat:** Keluarga yang cerdas digital adalah keluarga yang terlindungi dari disinformasi.`;

    const chapter3 = course.chapters.find(ch => ch.title.includes('Hoax'));
    if (chapter3) {
      await prisma.chapter.update({
        where: { id: chapter3.id },
        data: { content: chapter3Content }
      });
      console.log('✅ Updated Chapter 3: Hoax di Grup Keluarga');
    }

    console.log('\n🎉 FORMATTING UPDATE COMPLETED!');
    console.log('📚 All chapters now use improved formatting');
    console.log('🔗 Langkah Praktis sections are now more readable');

  } catch (error) {
    console.error('❌ Error updating formatting:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateIncidentResponseFormatting();
