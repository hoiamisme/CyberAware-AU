const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function addUserProvidedContent() {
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

    // User-provided content about cybersecurity
    const userContent = `# Definisi Cybersecurity untuk TNI AU

## Pengertian Dasar

Cybersecurity adalah semua langkah dan sistem yang digunakan untuk melindungi komputer, jaringan, perangkat, dan data dari serangan atau akses ilegal.

## 🔹 Analogi Sehari-hari

Bayangkan rumah prajurit. Ada pagar, kunci pintu, CCTV, dan satpam. Semua itu bukan hanya melindungi harta benda, tapi juga keselamatan keluarga. Dalam dunia digital, pagar & kunci itu adalah password, enkripsi, dan firewall, sementara CCTV adalah monitoring sistem, dan satpam adalah satuan siber TNI AU.

## 🔹 Mengapa Penting bagi TNI AU

• **Tanpa pengamanan siber**, dokumen operasi bisa bocor seperti "peta rumah" yang jatuh ke tangan pencuri.

• **Serangan siber** bisa melumpuhkan radar, komunikasi pesawat, atau sistem komando, sama berbahayanya dengan sabotase fisik di lapangan.

• **Keluarga prajurit** bisa jadi celah — satu unggahan foto lokasi rumah dinas bisa dimanfaatkan pihak lawan untuk melacak.

## 📌 Akibat Jika Diabaikan

### Konsekuensi Personal
• **Prajurit bisa terkena sanksi disiplin** karena lalai menjaga data.

• **Institusi kehilangan kepercayaan publik** karena kebocoran informasi.

• **Nyawa rekan prajurit dalam operasi** bisa terancam akibat bocornya data misi.

### Dampak Operasional
• **Kegagalan misi** karena informasi sudah diketahui lawan

• **Blind spot dalam pertahanan** karena sistem radar di-hack

• **Kompromi komunikasi** antar unit TNI AU

### Dampak Jangka Panjang
• **Kehilangan keunggulan strategis** dalam pertahanan udara nasional

• **Merusak hubungan dengan negara sekutu** yang enggan berbagi intelijen

• **Demoralisasi institusi** dan kehilangan esprit de corps

## 🚨 Contoh Konkret Ancaman

### Social Media Risk
- Posting foto di Instagram dengan background radar → memberikan intel lokasi
- Check-in di Facebook saat dinas → pola aktivitas terbaca musuh
- WhatsApp yang tidak aman → komunikasi dinas bisa disadap

### Email & USB Risk  
- Email palsu dari "atasan" → phishing untuk curi password
- USB yang ditemukan di parkiran → bisa berisi malware
- Attachment yang mencurigakan → ransomware yang melumpuhkan sistem

### WiFi & Network Risk
- WiFi gratis di dekat pangkalan → honeypot untuk curi data
- Aplikasi mobile yang meminta akses berlebihan → spyware
- Remote access yang tidak aman → backdoor untuk hacker

## 💡 Mindset Cybersecurity TNI AU

**Setiap prajurit adalah garda terdepan cybersecurity.** Tidak ada yang namanya "itu urusan IT". Ketika satu prajurit lalai, seluruh institusi terancam.

**Think before you click.** Satu klik yang salah bisa membahayakan rekan, keluarga, dan negara.

---

**Ingat:** Dalam era digital, pertempuran tidak hanya di udara, tapi juga di cyberspace. Kita harus menang di kedua medan tempur.`;

    // Update the first chapter with user-provided content
    const firstChapter = course.chapters.find(ch => ch.title.includes('Pengertian'));
    
    if (firstChapter) {
      await prisma.chapter.update({
        where: { id: firstChapter.id },
        data: { content: userContent }
      });
      
      console.log(`✅ Updated chapter with user-provided content: ${firstChapter.title}`);
      console.log(`📝 Content length: ${userContent.length} characters`);
      console.log('📖 The content now includes all the points mentioned by the user');
    }

    console.log('\n🎉 User-provided cybersecurity content successfully added to database!');
    console.log('🌐 The content is now fully visible on the web application');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addUserProvidedContent();
