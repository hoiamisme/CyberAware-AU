const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updateCourse8Content() {
  try {
    console.log('🔄 Memperbarui konten Kursus 8...');

    // Update konten untuk setiap chapter
    const chapters = [
      {
        title: 'Hindari judi online & pinjol (pinjaman online) ilegal',
        content: `## 1) Hindari judi online & pinjol (pinjaman online) ilegal — penjelasan panjang dan langkah praktis

### Mengapa ini penting

• **Judi online dan pinjol ilegal** sering membawa kerugian finansial langsung (uang hilang), pelanggaran privasi (data disalahgunakan), dan risiko hukum/komersial (termasuk ancaman penagihan yang melanggar hukum). Situs/akun perjudian ilegal dan aplikasi pinjol abal-abal juga sering menyebarkan data klien ke pihak ketiga atau menagih secara agresif.

### Cara kerja & tanda bahaya—apa yang harus dicurigai

• **Judi online**: Tawaran "menang besar cepat", domain/akun baru tanpa reputasi, iklan agresif di medsos atau grup chat, persyaratan verifikasi lemah namun meminta deposit instan.

• **Pinjol ilegal**: Tidak mencantumkan izin/resmi, bunga/pemungutan biaya yang tidak jelas, menuntut akses penuh ke kontak/galeri HP, menagih lewat ancaman atau penyebaran data ketika cicilan telat.

### Langkah praktis (jika ketemu/ditawarkan):

1. **Jangan buka link atau daftar.**

2. **Cek legalitas**: untuk pinjaman, periksa daftar fintech lending berizin di OJK (daftar resmi OJK menunjukkan layanan P2P/fintech yang diawasi).

3. Jika menemukan iklan pinjol/penawaran judi di medsos → **laporkan ke platform & ke Kominfo** (Aduan Konten) / OJK sesuai arahan. **Kominfo menerima aduan konten/iklan yang melanggar** dan ada jalur pelaporan untuk pinjol ilegal.

## Do (2):
• ✅ **Periksa izin/legalitas** pada situs atau aplikasi (cek OJK untuk pinjol yang mengaku "fintech lending").
• ✅ **Laporkan iklan/akun mencurigakan** ke platform & ke instansi terkait (Kominfo/OJK).

## Don't (2):
• ❌ **Jangan transfer uang atau berikan data sensitif** (KTP, akses SMS/OTP) pada aplikasi/akun yang tidak jelas legalitasnya.
• ❌ **Jangan menginstal APK dari sumber luar** untuk "akses cepat" ke layanan pinjol atau judi.`
      },
      {
        title: 'Jangan mudah tergiur investasi bodong',
        content: `## 2) Jangan mudah tergiur investasi bodong

### Mengapa ini penting

**Investasi bodong** (skema Ponzi, platform palsu, aplikasi "robot trading" yang menjanjikan keuntungan tinggi tanpa risiko) sering menarget orang yang ingin "cepat untung". Kerugian bisa total — modal hilang dan penipu menghilang.

### Tanda investasi berisiko/ilegal

• **Janji return besar &/atau pasti** (mis. "profit 20% per minggu") — tanda klasik investasi palsu.
• **Desakan untuk "deposit sekarang"** atau sistem referral yang memaksa rekrut baru.
• **Tidak ada informasi legal/izin** atau alamat kantor nyata.
• **Kesulitan menarik dana** (withdrawal ditunda, ada biaya tak wajar).

### Cara verifikasi & langkah aman

1. **Cek ke OJK** — OJK menyediakan daftar entitas jasa keuangan & fintech yang berizin; pastikan penawar terdaftar.

2. Untuk instrumen tertentu (mis. komoditas/derivatif/crypto), **periksa regulator terkait** (Bappebti untuk beberapa aset kripto/komoditas).

3. **Minta dokumen resmi**: prospektus, NPWP perusahaan, izin usaha, nomor registrasi OJK. Kalau penawar menolak atau memberi jawaban kabur → hindari.

4. **Jangan tergesa-gesa**: investor yang baik selalu membaca kontrak, memeriksa testimoni independen, dan tidak menaruh seluruh modal di satu instrumen.

## Do (2):
• ✅ **Periksa daftar entitas terdaftar** di OJK dan/atau Bappebti tergantung produk.
• ✅ **Minta bukti legalitas & review independen** sebelum setor modal.

## Don't (2):
• ❌ **Jangan percaya "jaminan" keuntungan** tanpa dokumen/legalitas.
• ❌ **Jangan kirim uang ke rekening pribadi** atau platform yang tidak punya izin.`
      },
      {
        title: 'Pahami aturan hukum dasar (UU ITE & UU PDP)',
        content: `## 3) Pahami aturan hukum dasar (UU ITE & UU PDP)

### UU ITE (singkat)

• **UU ITE** mengatur penggunaan informasi elektronik dan transaksi elektronik—termasuk ketentuan terkait penyebaran konten, penipuan online, dan tindakan yang merugikan lewat media elektronik. Undang-undang ini telah diperbarui dan mengalami perubahan (mis. perubahan pada beberapa pasal), sehingga penting mengacu pada teks undang-undang terbaru untuk detail.

### Implikasi praktis:

• **Menyebarkan konten fitnah, ancaman, atau penipuan** lewat internet bisa berujung pada tuntutan pidana/perdata sesuai ketentuan. Untuk pengguna sehari-hari: hindari menyebarkan konten yang belum diverifikasi, jangan gunakan media digital untuk ancaman/penipuan.

### UU PDP (Perlindungan Data Pribadi) (singkat)

• **UU PDP** mengatur hak subjek data, kewajiban pengendali/prosesor data, dan prinsip pemrosesan data (keamanan, tujuan, legalitas). UU ini memberi landasan bagi hak untuk akses, perbaikan, penghapusan data pribadi, dan kewajiban pihak yang memproses data untuk melindunginya.

### Implikasi praktis:

• **Jangan meminta atau menyebarkan data pribadi** orang lain tanpa izin. Organisasi yang memproses data harus melakukan perlindungan sesuai aturan (mis. enkripsi, pembatasan akses).

• Jika merasa data pribadi disalahgunakan, **ada hak untuk mengadu** ke mekanisme resmi sesuai UU PDP.

## Do (2):
• ✅ **Pahami hak dan kewajiban** terkait data pribadi dan transaksi elektronik.
• ✅ **Gunakan media digital secara bertanggung jawab** sesuai ketentuan hukum.

## Don't (2):
• ❌ **Jangan menyebarkan konten fitnah** atau yang merugikan pihak lain.
• ❌ **Jangan gunakan data pribadi orang lain** tanpa izin yang sah.`
      },
      {
        title: 'Terapkan budaya cek fakta sebelum menyebar',
        content: `## 4) Terapkan budaya cek fakta sebelum menyebar

### Mengapa ini penting

**Hoaks/disinformasi** sering menyebar cepat; menyebarkannya memperbesar dampak (kebingungan publik, panik, reputasi rusak). Membiasakan cek fakta mengurangi risiko ikut mempromosikan informasi salah.

### Langkah praktis cek fakta (langkah demi langkah)

1. **Periksa sumber**: Siapa yang menulis? Situs resmi atau akun anonim?

2. **Tanggal & konteks**: Apakah konten lama yang diputar ulang? Apakah konteksnya dipelintir?

3. **Cross-check**: Cari berita serupa di outlet media terpercaya atau situs fact-check (mis. TurnBackHoax / Mafindo, CekFakta).

4. **Reverse image search**: Gunakan Google Images / TinEye untuk cek asal foto/video.

5. **Periksa klaim numerik/statistik**: Cari sumber data asli (mis. BPS, kementerian terkait).

6. Kalau ragu → **jangan sebar**; beri label "belum terverifikasi" jika perlu sambil menunggu konfirmasi resmi.

### Situs & alat praktis (Indonesia): 
TurnBackHoax (Mafindo), CekFakta, portal / kanal resmi pemerintah, Google Reverse Image.

## Do (2):
• ✅ **Selalu cross-check klaim penting** ke sumber resmi atau situs pemeriksa fakta sebelum membagikan.
• ✅ **Ajarkan keluarga/teman**: "tahan sebarkan → cek sumber → baru share."

## Don't (2):
• ❌ **Jangan menyebarkan screenshot** tanpa mengecek sumber aslinya.
• ❌ **Jangan percaya judul sensasional** tanpa membaca isi & memeriksa kebenarannya.`
      }
    ];

    // Cari course 8
    const course = await prisma.course.findFirst({
      where: {
        title: 'Literasi Digital & Sikap Bijak Online'
      },
      include: {
        chapters: {
          orderBy: {
            order: 'asc'
          }
        }
      }
    });

    if (!course) {
      console.log('❌ Kursus 8 tidak ditemukan!');
      return;
    }

    console.log(`📚 Ditemukan kursus: ${course.title}`);
    console.log(`📖 Jumlah chapter: ${course.chapters.length}`);

    // Update setiap chapter
    for (let i = 0; i < chapters.length && i < course.chapters.length; i++) {
      const chapterData = chapters[i];
      const chapterId = course.chapters[i].id;

      await prisma.chapter.update({
        where: { id: chapterId },
        data: {
          content: chapterData.content
        }
      });

      console.log(`✅ Updated Chapter ${i + 1}: ${chapterData.title}`);
    }

    console.log('🎉 Semua konten berhasil diperbarui!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateCourse8Content();
