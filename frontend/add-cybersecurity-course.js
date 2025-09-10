// Script to add Cybersecurity course to database
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addCybersecurityCourse() {
  try {
    // Create the main course
    const course = await prisma.course.create({
      data: {
        title: "Definisi Cybersecurity & Relevansinya bagi TNI AU",
        description: "Kursus fundamental tentang pentingnya cybersecurity dalam lingkungan TNI AU, mencakup definisi, analogi sehari-hari, dan dampak langsung bagi operasional militer.",
        level: "Pemula",
        duration: "45 menit",
      }
    });

    console.log('Course created:', course);

    // Create chapters for the course
    const chapters = [
      {
        title: "Pengertian Cybersecurity",
        content: `Cybersecurity adalah semua langkah dan sistem yang digunakan untuk melindungi komputer, jaringan, perangkat, dan data dari serangan atau akses ilegal.

## Analogi Sehari-hari

Bayangkan rumah prajurit. Ada pagar, kunci pintu, CCTV, dan satpam. Semua itu bukan hanya melindungi harta benda, tapi juga keselamatan keluarga. 

Dalam dunia digital:
- **Pagar & kunci** = password, enkripsi, dan firewall
- **CCTV** = monitoring sistem
- **Satpam** = satuan siber TNI AU

Sama seperti rumah membutuhkan berlapis-lapis perlindungan, sistem digital juga memerlukan multiple layer security.`,
        order: 1,
        courseId: course.id
      },
      {
        title: "Mengapa Penting bagi TNI AU",
        content: `## Pentingnya Cybersecurity untuk TNI AU

### 1. Keamanan Data Operasional
- Tanpa pengamanan siber, dokumen operasi bisa bocor seperti "peta rumah" yang jatuh ke tangan pencuri
- Data misi rahasia memerlukan perlindungan setingkat keamanan nasional

### 2. Kesinambungan Operasional
- Serangan siber bisa melumpuhkan radar, komunikasi pesawat, atau sistem komando
- Sama berbahayanya dengan sabotase fisik di lapangan
- Dapat mengganggu koordinasi antar unit

### 3. Keamanan Personal
- Keluarga prajurit bisa jadi celah keamanan
- Satu unggahan foto lokasi rumah dinas bisa dimanfaatkan pihak lawan untuk melacak
- Media sosial dapat menjadi sumber intelijen bagi musuh`,
        order: 2,
        courseId: course.id
      },
      {
        title: "Konsekuensi Mengabaikan Cybersecurity",
        content: `## Akibat jika Cybersecurity Diabaikan

### 1. Konsekuensi Personal
- Prajurit bisa terkena sanksi disiplin karena lalai menjaga data
- Karir militer dapat terpengaruh akibat pelanggaran protokol keamanan
- Risiko tuntutan hukum atas kebocoran informasi

### 2. Konsekuensi Institusional
- Institusi kehilangan kepercayaan publik karena kebocoran informasi
- Menurunnya kredibilitas TNI AU di mata masyarakat
- Potensi kerugian finansial akibat pemulihan sistem

### 3. Konsekuensi Operasional
- Nyawa rekan prajurit dalam operasi bisa terancam akibat bocornya data misi
- Kegagalan misi akibat informasi yang sudah diketahui musuh
- Kerugian strategis dalam operasi militer

## Kesimpulan

Cybersecurity bukan hanya tanggung jawab unit IT, tetapi tanggung jawab setiap anggota TNI AU. Setiap prajurit adalah garda depan dalam pertahanan siber Indonesia.`,
        order: 3,
        courseId: course.id
      }
    ];

    // Create all chapters
    for (const chapterData of chapters) {
      const chapter = await prisma.chapter.create({
        data: chapterData
      });
      console.log('Chapter created:', chapter.title);
    }

    // Create some quiz questions
    const quizzes = [
      {
        question: "Apa definisi cybersecurity menurut materi ini?",
        answer: 1,
        courseId: course.id,
        options: [
          { text: "Sistem untuk melindungi komputer dari virus", order: 1 },
          { text: "Semua langkah dan sistem yang digunakan untuk melindungi komputer, jaringan, perangkat, dan data dari serangan atau akses ilegal", order: 2 },
          { text: "Software antivirus untuk komputer", order: 3 },
          { text: "Firewall untuk jaringan", order: 4 }
        ]
      },
      {
        question: "Dalam analogi rumah prajurit, apa yang diibaratkan sebagai 'satpam' dalam dunia digital?",
        answer: 2,
        courseId: course.id,
        options: [
          { text: "Password", order: 1 },
          { text: "Satuan siber TNI AU", order: 2 },
          { text: "Firewall", order: 3 },
          { text: "Enkripsi", order: 4 }
        ]
      },
      {
        question: "Mengapa serangan siber sama berbahayanya dengan sabotase fisik bagi TNI AU?",
        answer: 1,
        courseId: course.id,
        options: [
          { text: "Karena bisa melumpuhkan radar, komunikasi pesawat, atau sistem komando", order: 1 },
          { text: "Karena lebih mudah dilakukan", order: 2 },
          { text: "Karena tidak terdeteksi", order: 3 },
          { text: "Karena lebih murah", order: 4 }
        ]
      }
    ];

    // Create quizzes with options
    for (const quizData of quizzes) {
      const { options, ...quizInfo } = quizData;
      const quiz = await prisma.quiz.create({
        data: quizInfo
      });

      // Create quiz options
      for (const optionData of options) {
        await prisma.quizOption.create({
          data: {
            ...optionData,
            quizId: quiz.id
          }
        });
      }
      console.log('Quiz created:', quiz.question);
    }

    console.log('✅ Cybersecurity course added successfully!');
    console.log(`Course ID: ${course.id}`);
    console.log(`Total chapters: ${chapters.length}`);
    console.log(`Total quizzes: ${quizzes.length}`);

  } catch (error) {
    console.error('Error adding course:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addCybersecurityCourse();
