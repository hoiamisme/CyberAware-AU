const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateCybersecurityContent() {
  try {
    console.log('🔍 Checking cybersecurity course...');
    
    // Find cybersecurity course
    const course = await prisma.course.findFirst({
      where: { 
        OR: [
          { title: { contains: 'Cybersecurity' } },
          { title: { contains: 'Cyber Security' } }
        ]
      },
      include: {
        chapters: true
      }
    });

    if (!course) {
      console.log('❌ No cybersecurity course found');
      return;
    }

    console.log(`✅ Found course: ${course.title}`);
    console.log(`📚 Chapters: ${course.chapters.length}`);

    // Check if first chapter needs content update
    const firstChapter = course.chapters.find(ch => ch.title.includes('Pengenalan'));
    
    if (firstChapter) {
      console.log(`📖 Checking chapter: ${firstChapter.title}`);
      console.log(`📝 Current content length: ${firstChapter.content ? firstChapter.content.length : 0} characters`);
      
      if (!firstChapter.content || firstChapter.content.length < 100) {
        console.log('⚠️ Chapter needs content update');
        
        const fullContent = `# Pengenalan Cybersecurity untuk TNI AU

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
- Serangan siber bisa melumpuhkan radar, komunikasi pesawat, atau sistem komando
- Sama berbahayanya dengan sabotase fisik di lapangan

### 2. Keamanan Personal
- Keluarga prajurit bisa jadi celah keamanan
- Satu unggahan foto lokasi rumah dinas bisa dimanfaatkan pihak lawan untuk melacak
- Media sosial yang tidak aman bisa membocorkan informasi sensitif

### 3. Keamanan Institusi
- Reputasi TNI AU bergantung pada kemampuan menjaga kerahasiaan
- Kepercayaan publik terhadap institusi militer

## 📌 Akibat Jika Diabaikan

### Konsekuensi Personal
- Prajurit bisa terkena sanksi disiplin karena lalai menjaga data
- Karir militer terancam karena pelanggaran keamanan informasi

### Konsekuensi Operasional
- Nyawa rekan prajurit dalam operasi bisa terancam akibat bocornya data misi
- Kegagalan misi karena informasi sudah diketahui lawan

### Konsekuensi Institusional
- Institusi kehilangan kepercayaan publik karena kebocoran informasi
- Kerusakan hubungan diplomatik dengan negara sekutu
- Kerugian finansial untuk recovery dan penguatan sistem

## Kesimpulan

Cybersecurity bukan hanya tanggung jawab bagian IT, tetapi tanggung jawab setiap anggota TNI AU. Setiap prajurit adalah garda terdepan dalam pertahanan siber Indonesia.

---

**Ingat:** Satu kelalaian dalam cybersecurity bisa berakibat fatal bagi misi, rekan, dan negara.`;

        await prisma.chapter.update({
          where: { id: firstChapter.id },
          data: { content: fullContent }
        });
        
        console.log('✅ Chapter content updated successfully!');
      } else {
        console.log('✅ Chapter already has content');
      }
    }

    // Check all chapters
    for (const chapter of course.chapters) {
      console.log(`\n📖 Chapter: ${chapter.title}`);
      console.log(`📝 Content: ${chapter.content ? `${chapter.content.length} chars` : 'NO CONTENT'}`);
    }

    console.log('\n🎉 Content check completed!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateCybersecurityContent();
