// prisma/add-detailed-content.js - Menambahkan materi detail lengkap
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Menambahkan materi detail lengkap...')

  // Cari kursus "Dasar-dasar Keamanan Siber" 
  const course = await prisma.course.findFirst({
    where: {
      title: {
        contains: 'Dasar'
      }
    }
  })

  if (!course) {
    console.log('❌ Kursus tidak ditemukan')
    return
  }

  console.log(`📚 Menambah materi untuk kursus: ${course.title}`)

  // Hapus chapter dan quiz lama untuk kursus ini
  await prisma.quizOption.deleteMany({
    where: {
      quiz: {
        courseId: course.id
      }
    }
  })
  
  await prisma.quiz.deleteMany({
    where: { courseId: course.id }
  })
  
  await prisma.chapter.deleteMany({
    where: { courseId: course.id }
  })

  // Tambah Chapter 1: Pengantar Keamanan Siber
  const chapter1 = await prisma.chapter.create({
    data: {
      title: 'Pengantar Keamanan Siber',
      content: `# Pengantar Keamanan Siber

## Apa itu Keamanan Siber?

Keamanan siber adalah praktik melindungi sistem komputer, jaringan, dan data dari serangan digital, akses yang tidak sah, dan kerusakan. Dalam era digital saat ini, keamanan siber menjadi sangat penting karena:

### 1. Ancaman yang Berkembang
- **Malware**: Virus, worm, trojan, ransomware
- **Phishing**: Penipuan email dan website palsu
- **Social Engineering**: Manipulasi psikologis untuk mendapatkan informasi
- **DDoS Attacks**: Serangan untuk melumpuhkan layanan

### 2. Aset yang Dilindungi
- **Data Personal**: Informasi pribadi, finansial, medis
- **Infrastruktur Kritis**: Sistem listrik, air, transportasi
- **Rahasia Militer**: Informasi strategis TNI AU
- **Sistem Operasional**: Server, database, aplikasi

### 3. Prinsip CIA Triad
- **Confidentiality (Kerahasiaan)**: Data hanya bisa diakses oleh yang berwenang
- **Integrity (Integritas)**: Data tidak boleh diubah tanpa otorisasi
- **Availability (Ketersediaan)**: Sistem harus selalu dapat diakses saat dibutuhkan

### Contoh Kasus Nyata
1. **Stuxnet (2010)**: Malware yang menargetkan sistem nuklir Iran
2. **WannaCry (2017)**: Ransomware yang menginfeksi 300,000+ komputer
3. **SolarWinds (2020)**: Supply chain attack yang mempengaruhi pemerintah AS

### Peran TNI AU dalam Cyber Security
TNI Angkatan Udara memiliki tanggung jawab khusus dalam:
- Melindungi sistem radar dan komunikasi udara
- Mengamankan data intelijen dan operasional
- Mencegah cyber warfare terhadap infrastruktur penerbangan
- Kerjasama dengan instansi lain dalam cyber defense nasional`,
      videoUrl: 'https://www.youtube.com/embed/inWWhr5tnEA',
      order: 1,
      courseId: course.id
    }
  })

  // Tambah Chapter 2: Jenis-jenis Ancaman Siber
  const chapter2 = await prisma.chapter.create({
    data: {
      title: 'Jenis-jenis Ancaman Siber',
      content: `# Jenis-jenis Ancaman Siber

## 1. Malware (Malicious Software)

### Virus
- **Definisi**: Program yang menempel pada file lain dan menyebar
- **Cara Kerja**: Menginfeksi file executable, mengubah atau merusak data
- **Contoh**: ILOVEYOU virus, Melissa virus

### Worm
- **Definisi**: Program yang dapat menyebar sendiri melalui jaringan
- **Cara Kerja**: Menggunakan kelemahan sistem untuk menyebar otomatis
- **Contoh**: Conficker, Code Red

### Trojan Horse
- **Definisi**: Program yang menyamar sebagai software legitimate
- **Cara Kerja**: Memberikan akses backdoor kepada penyerang
- **Contoh**: Zeus banking trojan, Emotet

### Ransomware
- **Definisi**: Malware yang mengenkripsi data dan meminta tebusan
- **Cara Kerja**: Mengunci file korban, meminta pembayaran untuk dekripsi
- **Contoh**: WannaCry, Ryuk, CryptoLocker

## 2. Serangan Jaringan

### DDoS (Distributed Denial of Service)
- **Tujuan**: Melumpuhkan layanan dengan traffic berlebihan
- **Metode**: Menggunakan botnet untuk membanjiri target
- **Dampak**: Server down, layanan tidak dapat diakses

### Man-in-the-Middle (MITM)
- **Cara Kerja**: Penyerang memposisikan diri di antara komunikasi
- **Target**: WiFi publik, komunikasi tidak terenkripsi
- **Bahaya**: Pencurian data, manipulasi informasi

### SQL Injection
- **Target**: Database aplikasi web
- **Cara Kerja**: Memasukkan kode SQL berbahaya melalui input form
- **Dampak**: Akses unauthorized ke database

## 3. Social Engineering

### Phishing
- **Email Phishing**: Email palsu yang meminta informasi sensitif
- **Spear Phishing**: Serangan tertarget pada individu/organisasi tertentu
- **Whaling**: Phishing yang menargetkan eksekutif tingkat tinggi

### Pretexting
- **Definisi**: Membuat skenario palsu untuk mendapatkan informasi
- **Contoh**: Menyamar sebagai IT support, bank, atau instansi resmi

### Baiting
- **Cara Kerja**: Menggunakan umpan (USB, CD) yang terinfeksi malware
- **Target**: Rasa penasaran korban

## 4. Ancaman Advanced Persistent Threat (APT)

### Karakteristik APT
- **Durasi**: Serangan jangka panjang dan tersembunyi
- **Target**: Organisasi atau negara tertentu
- **Tujuan**: Mencuri data strategis atau spionase

### Tahapan APT
1. **Initial Compromise**: Masuk ke sistem target
2. **Establish Foothold**: Membuat akses persisten
3. **Escalate Privileges**: Mendapatkan akses admin
4. **Internal Reconnaissance**: Menjelajahi jaringan internal
5. **Move Laterally**: Menyebar ke sistem lain
6. **Maintain Presence**: Tetap tersembunyi di sistem
7. **Complete Mission**: Mencuri data atau merusak sistem

### Contoh Grup APT
- **APT1 (China)**: Comment Crew
- **APT28 (Russia)**: Fancy Bear
- **APT29 (Russia)**: Cozy Bear
- **Lazarus Group (North Korea)**

## 5. Ancaman terhadap TNI AU

### Target Spesifik TNI AU
- **Sistem Radar**: Gangguan pada deteksi pesawat
- **Komunikasi Udara**: Intersepsi atau jamming komunikasi pilot
- **Data Operasional**: Rencana misi, lokasi aset, personel
- **Sistem Logistik**: Supply chain dan maintenance schedule

### Skenario Serangan
1. **Cyber Warfare**: Serangan negara asing untuk melumpuhkan pertahanan udara
2. **Spionase**: Pencurian data intelijen dan teknologi militer
3. **Sabotase**: Merusak sistem kritis untuk mengganggu operasi
4. **Disinformasi**: Menyebarkan informasi palsu untuk menciptakan kebingungan`,
      videoUrl: 'https://www.youtube.com/embed/DqJjkMrpoYs',
      order: 2,
      courseId: course.id
    }
  })

  // Tambah Chapter 3: Langkah-langkah Pencegahan
  const chapter3 = await prisma.chapter.create({
    data: {
      title: 'Langkah-langkah Pencegahan',
      content: `# Langkah-langkah Pencegahan Keamanan Siber

## 1. Keamanan Teknis

### Update dan Patch Management
- **Sistem Operasi**: Selalu update Windows, Linux, macOS ke versi terbaru
- **Software Applications**: Update browser, office, antivirus secara rutin
- **Firmware**: Update BIOS, router, perangkat jaringan
- **Patch Tuesday**: Microsoft merilis patch setiap Selasa kedua bulan

### Antivirus dan Anti-malware
- **Real-time Protection**: Scanning otomatis file yang diakses
- **Scheduled Scans**: Pemindaian berkala seluruh sistem
- **Heuristic Analysis**: Deteksi malware berdasarkan perilaku
- **Cloud-based Detection**: Database threat terbaru dari cloud

### Firewall Configuration
- **Network Firewall**: Filtering traffic antar jaringan
- **Host-based Firewall**: Proteksi individual komputer
- **Application Firewall**: Filtering pada level aplikasi
- **Rule Configuration**: Buat aturan allow/deny yang tepat

### Encryption
- **Data at Rest**: Enkripsi hard drive, database, backup
- **Data in Transit**: HTTPS, VPN, secure email
- **End-to-end Encryption**: WhatsApp, Signal untuk komunikasi
- **Key Management**: Kelola kunci enkripsi dengan aman

## 2. Keamanan Administrative

### Access Control
- **Principle of Least Privilege**: Berikan akses minimum yang diperlukan
- **Role-based Access**: Akses berdasarkan jabatan/fungsi
- **Regular Review**: Audit akses user secara berkala
- **Segregation of Duties**: Pisahkan tugas kritis pada beberapa orang

### User Account Management
- **Strong Password Policy**: Minimal 12 karakter, kompleks
- **Multi-factor Authentication (MFA)**: SMS, app, hardware token
- **Account Lockout**: Kunci akun setelah login gagal berulang
- **Regular Password Change**: Ganti password secara berkala

### Security Awareness Training
- **Phishing Simulation**: Latihan deteksi email phishing
- **Social Engineering**: Edukasi teknik manipulasi
- **Incident Reporting**: Cara melaporkan suspicious activity
- **Security Updates**: Briefing threat terbaru secara rutin

### Backup and Recovery
- **3-2-1 Rule**: 3 copy, 2 media berbeda, 1 offsite
- **Regular Testing**: Test restore procedure secara berkala
- **Air-gapped Backup**: Backup yang terpisah dari jaringan
- **Version Control**: Simpan multiple versi backup

## 3. Keamanan Physical

### Physical Access Control
- **Badging System**: Kartu akses untuk area sensitif
- **Biometric**: Fingerprint, retina scan untuk high-security
- **Visitor Management**: Log dan escort pengunjung
- **CCTV Monitoring**: Surveillance area kritis 24/7

### Device Security
- **Asset Inventory**: Tracking semua perangkat IT
- **Device Encryption**: Encrypt laptop, mobile device
- **USB Port Control**: Disable atau monitor USB usage
- **Clean Desk Policy**: Jangan tinggalkan dokumen sensitif

### Environmental Controls
- **Server Room Security**: Akses terbatas, monitoring suhu
- **Power Management**: UPS, generator backup
- **Fire Suppression**: Sistem pemadam khusus server
- **Cable Management**: Lindungi kabel jaringan dari tampering

## 4. Keamanan Operasional

### Network Monitoring
- **SIEM (Security Information and Event Management)**: Centralised logging
- **IDS/IPS**: Intrusion Detection/Prevention System
- **Network Segmentation**: Pisahkan jaringan berdasarkan fungsi
- **Traffic Analysis**: Monitor unusual network activity

### Vulnerability Management
- **Regular Scanning**: Vulnerability assessment berkala
- **Penetration Testing**: Ethical hacking untuk test security
- **Risk Assessment**: Prioritas vulnerability berdasarkan risk
- **Remediation Timeline**: SLA untuk patch vulnerability

### Incident Response
- **Incident Response Team**: Tim siap 24/7 untuk respond incident
- **Response Procedures**: Langkah-langkah standar handle incident
- **Communication Plan**: Siapa yang dihubungi, kapan, bagaimana
- **Post-incident Review**: Lessons learned dan improvement

### Business Continuity
- **Disaster Recovery Plan**: Prosedur pemulihan pasca disaster
- **Alternative Sites**: Backup location untuk operasi
- **Communication**: Sistem komunikasi darurat
- **Regular Drills**: Latihan disaster recovery

## 5. Implementasi di TNI AU

### Struktur Organisasi Cyber Security
- **Cyber Command**: Unit khusus cyber defense
- **CSIRT (Computer Security Incident Response Team)**: Tim respons insiden
- **Security Officer**: Petugas keamanan di setiap unit
- **Training Center**: Pusat pelatihan cyber security

### Standar dan Regulasi
- **ISO 27001**: International standard untuk information security
- **NIST Framework**: National Institute of Standards and Technology
- **Permen TNI**: Peraturan internal TNI tentang cyber security
- **Classification Guidelines**: Klasifikasi data dan dokumen

### Kerjasama dan Koordinasi
- **BSSN**: Badan Siber dan Sandi Negara
- **Polri**: Cyber crime investigation
- **Swasta**: Sharing threat intelligence
- **Internasional**: Cyber defense cooperation

### Metrics dan KPI
- **Security Incidents**: Jumlah dan severity incident
- **Response Time**: Waktu respons terhadap incident
- **Training Completion**: Persentase personel yang sudah training
- **Vulnerability Closure**: Waktu menutup vulnerability`,
      videoUrl: 'https://www.youtube.com/embed/6fEB6CCEc_c',
      order: 3,
      courseId: course.id
    }
  })

  console.log('✅ Berhasil menambahkan 3 chapter dengan materi lengkap')

  // Tambah Quiz untuk Chapter 1
  const quiz1 = await prisma.quiz.create({
    data: {
      question: 'Apa kepanjangan dari CIA Triad dalam keamanan siber?',
      answer: 1,
      courseId: course.id
    }
  })

  await prisma.quizOption.createMany({
    data: [
      { text: 'Central Intelligence Agency', order: 0, quizId: quiz1.id },
      { text: 'Confidentiality, Integrity, Availability', order: 1, quizId: quiz1.id },
      { text: 'Computer Information Assurance', order: 2, quizId: quiz1.id },
      { text: 'Cyber Intelligence Analysis', order: 3, quizId: quiz1.id }
    ]
  })

  const quiz2 = await prisma.quiz.create({
    data: {
      question: 'Manakah yang BUKAN termasuk jenis malware?',
      answer: 2,
      courseId: course.id
    }
  })

  await prisma.quizOption.createMany({
    data: [
      { text: 'Virus', order: 0, quizId: quiz2.id },
      { text: 'Ransomware', order: 1, quizId: quiz2.id },
      { text: 'Firewall', order: 2, quizId: quiz2.id },
      { text: 'Trojan Horse', order: 3, quizId: quiz2.id }
    ]
  })

  const quiz3 = await prisma.quiz.create({
    data: {
      question: 'Apa yang dimaksud dengan Social Engineering?',
      answer: 0,
      courseId: course.id
    }
  })

  await prisma.quizOption.createMany({
    data: [
      { text: 'Manipulasi psikologis untuk mendapatkan informasi', order: 0, quizId: quiz3.id },
      { text: 'Rekayasa software', order: 1, quizId: quiz3.id },
      { text: 'Membangun sistem sosial', order: 2, quizId: quiz3.id },
      { text: 'Analisis jejaring sosial', order: 3, quizId: quiz3.id }
    ]
  })

  const quiz4 = await prisma.quiz.create({
    data: {
      question: 'Berapa karakter minimum yang disarankan untuk password yang kuat?',
      answer: 2,
      courseId: course.id
    }
  })

  await prisma.quizOption.createMany({
    data: [
      { text: '6 karakter', order: 0, quizId: quiz4.id },
      { text: '8 karakter', order: 1, quizId: quiz4.id },
      { text: '12 karakter', order: 2, quizId: quiz4.id },
      { text: '16 karakter', order: 3, quizId: quiz4.id }
    ]
  })

  const quiz5 = await prisma.quiz.create({
    data: {
      question: 'Apa kepanjangan dari APT dalam konteks cyber security?',
      answer: 1,
      courseId: course.id
    }
  })

  await prisma.quizOption.createMany({
    data: [
      { text: 'Application Programming Tool', order: 0, quizId: quiz5.id },
      { text: 'Advanced Persistent Threat', order: 1, quizId: quiz5.id },
      { text: 'Automated Penetration Test', order: 2, quizId: quiz5.id },
      { text: 'Active Protection Technology', order: 3, quizId: quiz5.id }
    ]
  })

  console.log('✅ Berhasil menambahkan 5 soal quiz')
  console.log(`📊 Total data untuk kursus "${course.title}":`)
  console.log('   - 3 Chapter materi lengkap')
  console.log('   - 5 Soal quiz')
  console.log('   - Video pembelajaran untuk setiap chapter')
  console.log('\n🎯 Silakan test aplikasi dan lihat materi yang sudah ditambahkan!')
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
