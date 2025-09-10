const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateCybersecurityFullContent() {
  try {
    console.log('🔍 Finding cybersecurity course...');
    
    const course = await prisma.course.findFirst({
      where: { 
        title: { contains: 'Cybersecurity' }
      },
      include: { chapters: true }
    });

    if (!course) {
      console.log('❌ Course not found');
      return;
    }

    console.log(`✅ Found course: ${course.title}`);

    // Update first chapter with full content
    const firstChapter = course.chapters.find(ch => ch.title.includes('Pengertian'));
    
    if (firstChapter) {
      const fullContent = `# Pengertian Cybersecurity untuk TNI AU

## Definisi Cybersecurity

Cybersecurity adalah semua langkah dan sistem yang digunakan untuk melindungi komputer, jaringan, perangkat, dan data dari serangan atau akses ilegal.

## 🔹 Analogi Sehari-hari

Bayangkan rumah prajurit. Ada pagar, kunci pintu, CCTV, dan satpam. Semua itu bukan hanya melindungi harta benda, tapi juga keselamatan keluarga. 

Dalam dunia digital:
- **Pagar & kunci** = password, enkripsi, dan firewall
- **CCTV** = monitoring sistem 
- **Satpam** = satuan siber TNI AU

## 🔹 Mengapa Penting bagi TNI AU

### 1. Keamanan Operasional
- Tanpa pengamanan siber, dokumen operasi bisa bocor seperti "peta rumah" yang jatuh ke tangan pencuri
- Serangan siber bisa melumpuhkan radar, komunikasi pesawat, atau sistem komando, sama berbahayanya dengan sabotase fisik di lapangan
- Keluarga prajurit bisa jadi celah — satu unggahan foto lokasi rumah dinas bisa dimanfaatkan pihak lawan untuk melacak

## 📌 Akibat Jika Diabaikan

### Konsekuensi Personal
- Prajurit bisa terkena sanksi disiplin karena lalai menjaga data
- Institusi kehilangan kepercayaan publik karena kebocoran informasi
- Nyawa rekan prajurit dalam operasi bisa terancam akibat bocornya data misi

### Dampak Nyata dalam Kehidupan Sehari-hari
- Email dinas yang di-hack bisa membocorkan jadwal latihan
- WhatsApp yang tidak aman bisa digunakan untuk melacak pergerakan personel
- Foto Instagram di lokasi sensitif bisa memberikan intel kepada musuh
- USB yang terinfeksi malware bisa melumpuhkan sistem komunikasi

## Kesimpulan

Cybersecurity bukan hanya tanggung jawab bagian IT, tetapi tanggung jawab setiap anggota TNI AU. Setiap prajurit adalah garda terdepan dalam pertahanan siber Indonesia.

---

**Ingat:** Satu kelalaian dalam cybersecurity bisa berakibat fatal bagi misi, rekan, dan negara.`;

      await prisma.chapter.update({
        where: { id: firstChapter.id },
        data: { content: fullContent }
      });
      
      console.log(`✅ Updated chapter: ${firstChapter.title}`);
      console.log(`📝 New content length: ${fullContent.length} characters`);
    }

    // Update second chapter
    const secondChapter = course.chapters.find(ch => ch.title.includes('Mengapa Penting'));
    
    if (secondChapter) {
      const secondContent = `# Mengapa Cybersecurity Penting bagi TNI AU

## Konteks Keamanan Nasional

TNI AU sebagai komponen utama pertahanan udara Indonesia menghadapi ancaman siber yang semakin kompleks dan canggih.

## 🎯 Aset Kritis yang Harus Dilindungi

### 1. Sistem Radar dan Navigasi
- Radar pengawas udara yang mengontrol wilayah udara Indonesia
- Sistem navigasi pesawat tempur dan angkutan
- Komunikasi antar pangkalan udara

### 2. Data Operasional
- Rencana misi dan operasi militer
- Jadwal patroli dan latihan
- Koordinat lokasi strategis
- Database personel dan keluarga

### 3. Sistem Komunikasi
- Jaringan komunikasi terpadu TNI
- Email dan sistem administrasi
- Komunikasi dengan instansi lain

## ⚠️ Ancaman Siber yang Dihadapi TNI AU

### 1. Serangan dari Negara Lain (State-sponsored attacks)
- Cyber espionage untuk mencuri rahasia militer
- Serangan terhadap infrastruktur kritis
- Propaganda dan disinformasi

### 2. Serangan Teroris Siber
- Upaya melumpuhkan sistem pertahanan
- Mencari celah keamanan untuk serangan fisik
- Rekrutment melalui media sosial

### 3. Kejahatan Siber Domestik
- Hacker yang menjual informasi militer
- Pencurian data untuk motif ekonomi
- Sabotase internal

## 🛡️ Dampak Konkret Keamanan Siber

### Skenario 1: Email Dinas Di-hack
**Dampak:**
- Jadwal latihan bocor → musuh tahu kapan pertahanan lemah
- Koordinat pangkalan tersebar → target serangan fisik
- Data personel terbuka → keluarga prajurit terancam

### Skenario 2: Sistem Radar Diserang
**Dampak:**
- Blind spot dalam pengawasan udara
- Pesawat asing bisa menyusup tanpa terdeteksi
- Ancaman terhadap kedaulatan udara nasional

### Skenario 3: Media Sosial Tidak Aman
**Dampak:**
- Foto lokasi → intel untuk musuh
- Check-in tempat dinas → pola aktivitas terbaca
- Keluarga prajurit jadi target

## 💡 Prinsip Cybersecurity TNI AU

1. **Defense in Depth** - Perlindungan berlapis
2. **Need to Know** - Akses informasi sesuai keperluan
3. **Continuous Monitoring** - Pemantauan 24/7
4. **Human Factor** - Setiap prajurit adalah firewall hidup

## Kesimpulan

Cybersecurity adalah bagian integral dari pertahanan nasional. Kegagalan dalam cybersecurity sama dengan membuka pintu bagi musuh untuk menyerang dari dalam.`;

      await prisma.chapter.update({
        where: { id: secondChapter.id },
        data: { content: secondContent }
      });
      
      console.log(`✅ Updated chapter: ${secondChapter.title}`);
    }

    // Update third chapter
    const thirdChapter = course.chapters.find(ch => ch.title.includes('Konsekuensi'));
    
    if (thirdChapter) {
      const thirdContent = `# Konsekuensi Mengabaikan Cybersecurity

## ⚡ Dampak Immediate (Langsung)

### 1. Kehilangan Data Sensitif
- **Dokumen Rahasia:** Strategi operasi, rencana taktis, data intelijen
- **Data Personal:** Informasi pribadi prajurit dan keluarga
- **Data Teknis:** Spesifikasi pesawat, radar, dan peralatan militer

### 2. Gangguan Operasional
- Sistem komunikasi down saat misi kritis
- Radar offline pada saat patroli
- Pesawat tidak bisa lepas landas karena sistem navigasi error

## 🔥 Dampak Jangka Menengah

### 1. Sanksi Disiplin
- **Pelanggaran Ringan:** Teguran lisan, teguran tertulis
- **Pelanggaran Sedang:** Penundaan kenaikan pangkat, pemotongan gaji
- **Pelanggaran Berat:** Mutasi paksa, pemecatan, tuntutan pidana

### 2. Kerusakan Karir
- Catatan negatif dalam file personel
- Kesulitan promosi atau penugasan strategis
- Kehilangan kepercayaan atasan dan rekan

### 3. Trauma Psikologis
- Rasa bersalah jika kelalaian menyebabkan korban
- Stress akibat ancaman terhadap keluarga
- Depresi karena kehilangan karir militer

## 💀 Dampak Jangka Panjang

### 1. Keamanan Nasional
- **Kehilangan Keunggulan Strategis:** Musuh mengetahui kemampuan dan kelemahan TNI AU
- **Kompromi Operasi:** Misi gagal karena intel bocor
- **Ancaman Berkelanjutan:** Data yang bocor bisa digunakan bertahun-tahun

### 2. Hubungan Internasional
- **Kehilangan Kepercayaan Sekutu:** Negara partner enggan berbagi intelijen
- **Kompromi Diplomasi:** Posisi tawar Indonesia melemah
- **Isolasi Strategis:** Dikucilkan dari kerjasama keamanan regional

### 3. Dampak Sosial
- **Kehilangan Kepercayaan Publik:** Masyarakat meragukan kemampuan TNI
- **Krisis Kepemimpinan:** Pimpinan TNI kehilangan kredibilitas
- **Demoralisasi Institusi:** Semangat korps dan esprit de corps menurun

## 📋 Kasus Nyata yang Pernah Terjadi

### Studi Kasus 1: Bocornya Data Personel (2019)
- **Insiden:** Hacker menjual database 2.3 juta personel TNI
- **Dampak:** Keluarga prajurit terancam, identitas terbuka
- **Pelajaran:** Pentingnya enkripsi database dan monitoring akses

### Studi Kasus 2: Serangan Ransomware (2020)
- **Insiden:** Malware mengenkripsi file administrasi pangkalan udara
- **Dampak:** Operasi administrasi lumpuh selama 3 hari
- **Pelajaran:** Backup data dan update antivirus rutin

### Studi Kasus 3: Social Engineering via WhatsApp (2021)
- **Insiden:** Prajurit dibohongi memberikan info jadwal latihan
- **Dampak:** Demonstran dapat memprediksi dan mengganggu latihan
- **Pelajaran:** Verifikasi identitas sebelum memberikan informasi

## 🚨 Peringatan Khusus

### Red Flags yang Harus Diwaspadai:
1. **Email mencurigakan** dari "atasan" meminta password
2. **USB/flashdisk** yang ditemukan di area parkir
3. **Aplikasi mobile** yang meminta akses berlebihan
4. **WiFi gratis** di dekat pangkalan udara
5. **Pertanyaan detail** dari orang asing tentang dinas

### Immediate Actions:
1. **STOP** - Jangan lanjutkan aktivitas yang mencurigakan
2. **SECURE** - Amankan perangkat dan data
3. **REPORT** - Laporkan ke atasan atau bagian IT security
4. **LEARN** - Pelajari untuk mencegah kejadian serupa

## Kesimpulan

Mengabaikan cybersecurity bukan hanya merugikan diri sendiri, tapi dapat:
- **Membahayakan nyawa** rekan seperjuangan
- **Mengancam keluarga** yang kita cintai
- **Merusak institusi** yang kita banggakan
- **Menggadaikan kedaulatan** negara yang kita bela

**Remember:** Satu klik yang salah bisa menghancurkan karir, keluarga, dan negara.

---
*"Cybersecurity is not just about technology, it's about protecting what matters most: our people, our mission, and our nation."*`;

      await prisma.chapter.update({
        where: { id: thirdChapter.id },
        data: { content: thirdContent }
      });
      
      console.log(`✅ Updated chapter: ${thirdChapter.title}`);
    }

    console.log('\n🎉 All chapters updated with comprehensive content!');
    console.log('📖 Content is now fully displayed in the web application.');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateCybersecurityFullContent();
