// prisma/add-sample-data.js
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Menambah data contoh materi dan quiz...')

  // Update course pertama dengan materi lengkap
  const course1 = await prisma.course.findFirst({
    where: { title: { contains: 'Dasar Keamanan' } }
  })

  if (course1) {
    // Hapus chapters dan quiz lama
    await prisma.quizOption.deleteMany({
      where: { quiz: { courseId: course1.id } }
    })
    await prisma.quiz.deleteMany({ where: { courseId: course1.id } })
    await prisma.chapter.deleteMany({ where: { courseId: course1.id } })

    // Tambah chapters baru dengan urutan
    await prisma.chapter.createMany({
      data: [
        {
          title: 'Pengantar Keamanan Siber',
          content: `Keamanan siber adalah praktik melindungi sistem, jaringan, dan program dari serangan digital. Serangan-serangan ini biasanya bertujuan untuk mengakses, mengubah, atau menghancurkan informasi sensitif; memeras uang dari pengguna; atau mengganggu proses bisnis normal.

Mengimplementasikan langkah-langkah keamanan siber yang efektif sangat menantang hari ini karena ada lebih banyak perangkat daripada orang, dan penyerang menjadi lebih inovatif.

Ancaman keamanan siber dapat berupa:
- Malware (virus, worm, trojan)
- Phishing dan social engineering
- Ransomware
- DDoS attacks
- Insider threats

Dalam bab ini, kita akan mempelajari konsep dasar dan pentingnya keamanan siber dalam era digital saat ini, khususnya dalam konteks organisasi militer seperti TNI AU.`,
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          order: 1,
          courseId: course1.id
        },
        {
          title: 'Jenis-jenis Ancaman Cyber',
          content: `Dalam dunia digital yang terus berkembang, berbagai jenis ancaman cyber bermunculan dengan tingkat kompleksitas yang berbeda. Sebagai personel TNI AU, memahami ancaman-ancaman ini sangat penting untuk menjaga keamanan sistem dan data.

1. Malware
   - Virus: Program yang menginfeksi file lain
   - Worm: Program yang mereplikasi diri
   - Trojan: Program yang menyamar sebagai software legitimate
   - Spyware: Program yang mencuri informasi

2. Serangan Jaringan
   - DDoS (Distributed Denial of Service)
   - Man-in-the-Middle attacks
   - SQL Injection
   - Cross-Site Scripting (XSS)

3. Social Engineering
   - Phishing emails
   - Pretexting
   - Baiting
   - Quid pro quo

4. Ancaman Internal
   - Karyawan yang tidak puas
   - Human error
   - Privilege abuse

Setiap jenis ancaman memerlukan strategi pertahanan yang berbeda dan pemahaman mendalam tentang cara kerjanya.`,
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          order: 2,
          courseId: course1.id
        },
        {
          title: 'Prinsip Dasar Keamanan Informasi',
          content: `Keamanan informasi dibangun atas tiga pilar utama yang dikenal sebagai CIA Triad:

1. Confidentiality (Kerahasiaan)
   - Informasi hanya dapat diakses oleh pihak yang berwenang
   - Menggunakan enkripsi dan kontrol akses
   - Penting untuk data klasifikasi militer

2. Integrity (Integritas)
   - Data tidak boleh diubah tanpa otorisasi
   - Menggunakan digital signatures dan checksums
   - Memastikan data tetap akurat dan lengkap

3. Availability (Ketersediaan)
   - Sistem dan data harus tersedia saat dibutuhkan
   - Backup dan disaster recovery
   - Redundancy sistem

Prinsip tambahan:
- Authentication (Autentikasi): Memverifikasi identitas user
- Authorization (Otorisasi): Memberikan akses sesuai hak
- Non-repudiation: Mencegah penyangkalan tindakan
- Accountability: Pertanggungjawaban atas tindakan

Dalam konteks TNI AU, penerapan prinsip-prinsip ini harus mempertimbangkan aspek keamanan nasional dan operasional militer.`,
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          order: 3,
          courseId: course1.id
        },
        {
          title: 'Implementasi Keamanan dalam Organisasi',
          content: `Mengimplementasikan keamanan siber dalam organisasi memerlukan pendekatan yang holistik dan melibatkan semua level organisasi.

1. Kebijakan Keamanan
   - Security policy yang jelas dan komprehensif
   - Standard Operating Procedures (SOP)
   - Incident response procedures
   - Regular policy updates

2. Teknologi Keamanan
   - Firewall dan intrusion detection systems
   - Antivirus dan anti-malware
   - Encryption technologies
   - Secure communication protocols

3. Pelatihan dan Awareness
   - Regular security training untuk semua personel
   - Phishing simulation exercises
   - Security awareness campaigns
   - Incident reporting procedures

4. Manajemen Risiko
   - Risk assessment dan analysis
   - Vulnerability management
   - Business continuity planning
   - Regular security audits

5. Compliance dan Governance
   - Adherence to military standards
   - Regular compliance audits
   - Documentation dan reporting
   - Continuous improvement

Implementasi yang efektif memerlukan komitmen dari leadership dan partisipasi aktif dari seluruh anggota organisasi.`,
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          order: 4,
          courseId: course1.id
        }
      ]
    })

    // Tambah quiz untuk course
    const quiz1 = await prisma.quiz.create({
      data: {
        question: 'Apa yang dimaksud dengan CIA Triad dalam keamanan informasi?',
        answer: 1,
        courseId: course1.id,
        options: {
          create: [
            { text: 'Central Intelligence Agency Triangle', order: 0 },
            { text: 'Confidentiality, Integrity, Availability', order: 1 },
            { text: 'Computer Information Architecture', order: 2 },
            { text: 'Cyber Intelligence Agency', order: 3 }
          ]
        }
      }
    })

    const quiz2 = await prisma.quiz.create({
      data: {
        question: 'Jenis malware yang dapat mereplikasi diri tanpa campur tangan user adalah?',
        answer: 2,
        courseId: course1.id,
        options: {
          create: [
            { text: 'Virus', order: 0 },
            { text: 'Trojan', order: 1 },
            { text: 'Worm', order: 2 },
            { text: 'Spyware', order: 3 }
          ]
        }
      }
    })

    const quiz3 = await prisma.quiz.create({
      data: {
        question: 'Serangan yang bertujuan untuk membuat layanan tidak tersedia disebut?',
        answer: 0,
        courseId: course1.id,
        options: {
          create: [
            { text: 'DDoS (Distributed Denial of Service)', order: 0 },
            { text: 'SQL Injection', order: 1 },
            { text: 'Cross-Site Scripting', order: 2 },
            { text: 'Man-in-the-Middle', order: 3 }
          ]
        }
      }
    })

    console.log('✅ Berhasil menambahkan materi dan quiz untuk course "Dasar Keamanan Siber"')
  }

  console.log('🎉 Data contoh berhasil ditambahkan! Buka Prisma Studio untuk melihat: http://localhost:5555')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
