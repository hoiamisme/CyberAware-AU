"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// prisma/add-sample-data.ts - Script untuk menambah data contoh
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Menambah data contoh materi dan quiz...');
    // Update course pertama dengan materi lengkap
    const course1 = await prisma.course.findFirst({
        where: { title: { contains: 'Dasar Keamanan' } }
    });
    if (course1) {
        // Hapus chapters dan quiz lama
        await prisma.quizOption.deleteMany({
            where: { quiz: { courseId: course1.id } }
        });
        await prisma.quiz.deleteMany({ where: { courseId: course1.id } });
        await prisma.chapter.deleteMany({ where: { courseId: course1.id } });
        // Tambah chapters baru dengan urutan
        const chapters = await prisma.chapter.createMany({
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
        });
        // Tambah quiz untuk setiap chapter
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
        });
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
        });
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
        });
        const quiz4 = await prisma.quiz.create({
            data: {
                question: 'Teknik social engineering yang menggunakan email palsu untuk mencuri informasi adalah?',
                answer: 1,
                courseId: course1.id,
                options: {
                    create: [
                        { text: 'Baiting', order: 0 },
                        { text: 'Phishing', order: 1 },
                        { text: 'Pretexting', order: 2 },
                        { text: 'Quid pro quo', order: 3 }
                    ]
                }
            }
        });
        console.log('✅ Berhasil menambahkan materi dan quiz untuk course "Dasar Keamanan Siber"');
    }
    // Update course kedua jika ada
    const course2 = await prisma.course.findFirst({
        where: { title: { contains: 'Ethical Hacking' } }
    });
    if (course2) {
        // Hapus data lama
        await prisma.quizOption.deleteMany({
            where: { quiz: { courseId: course2.id } }
        });
        await prisma.quiz.deleteMany({ where: { courseId: course2.id } });
        await prisma.chapter.deleteMany({ where: { courseId: course2.id } });
        // Tambah chapters untuk Ethical Hacking
        await prisma.chapter.createMany({
            data: [
                {
                    title: 'Pengantar Ethical Hacking',
                    content: `Ethical Hacking, juga dikenal sebagai "White Hat Hacking" atau "Penetration Testing", adalah praktik menggunakan teknik hacking untuk tujuan positif yaitu mengidentifikasi dan memperbaiki kerentanan keamanan sistem.

Perbedaan Ethical Hacker vs Malicious Hacker:
- Ethical Hacker: Memiliki izin, melaporkan kerentanan, bertujuan membantu
- Malicious Hacker: Tanpa izin, merusak sistem, bertujuan merugikan

Jenis-jenis Ethical Hacker:
1. White Hat: Hacker yang bekerja untuk kebaikan
2. Black Hat: Hacker dengan niat jahat
3. Gray Hat: Hacker yang berada di area abu-abu

Metodologi Ethical Hacking:
1. Reconnaissance (Pengintaian)
2. Scanning dan Enumeration
3. Gaining Access
4. Maintaining Access
5. Covering Tracks
6. Reporting

Dalam konteks TNI AU, ethical hacking digunakan untuk:
- Menguji keamanan sistem militer
- Mengidentifikasi kerentanan sebelum musuh
- Meningkatkan postur keamanan siber
- Memvalidasi efektivitas kontrol keamanan`,
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                    order: 1,
                    courseId: course2.id
                },
                {
                    title: 'Tools dan Teknik Reconnaissance',
                    content: `Reconnaissance adalah fase pertama dalam ethical hacking dimana hacker mengumpulkan informasi sebanyak mungkin tentang target.

Jenis Reconnaissance:
1. Passive Reconnaissance
   - Tidak berinteraksi langsung dengan target
   - OSINT (Open Source Intelligence)
   - Social media analysis
   - DNS lookup
   - Whois information

2. Active Reconnaissance
   - Berinteraksi langsung dengan target
   - Port scanning
   - Network mapping
   - Service enumeration

Tools Reconnaissance:
- Nmap: Network discovery dan security auditing
- Maltego: Link analysis dan data mining
- theHarvester: Email dan subdomain gathering
- Shodan: Search engine untuk IoT devices
- Google Dorking: Advanced search techniques

Teknik OSINT:
- Social media intelligence gathering
- Public records search
- Company websites analysis
- Job posting analysis
- Technical documentation review

Legal dan Ethical Considerations:
- Selalu dapatkan izin tertulis
- Batasi scope testing
- Dokumentasikan semua aktivitas
- Jaga kerahasiaan informasi
- Report findings secara bertanggung jawab`,
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                    order: 2,
                    courseId: course2.id
                },
                {
                    title: 'Vulnerability Assessment dan Penetration Testing',
                    content: `Vulnerability Assessment dan Penetration Testing adalah dua komponen penting dalam ethical hacking yang sering digunakan bersama namun memiliki tujuan berbeda.

Vulnerability Assessment:
- Identifikasi dan katalog kerentanan
- Automated scanning
- Risk prioritization
- Regular assessment schedule
- Compliance reporting

Penetration Testing:
- Exploit kerentanan yang ditemukan
- Manual testing techniques
- Real-world attack simulation
- Business impact assessment
- Detailed exploitation reporting

Metodologi PTES (Penetration Testing Execution Standard):
1. Pre-engagement interactions
2. Intelligence gathering
3. Threat modeling
4. Vulnerability analysis
5. Exploitation
6. Post-exploitation
7. Reporting

Types of Penetration Testing:
- Network Penetration Testing
- Web Application Testing
- Wireless Network Testing
- Social Engineering Testing
- Physical Security Testing

Tools untuk Vulnerability Assessment:
- Nessus: Comprehensive vulnerability scanner
- OpenVAS: Open source vulnerability scanner
- Qualys: Cloud-based security platform
- Rapid7 Nexpose: Vulnerability management
- Acunetix: Web application security scanner

Best Practices:
- Define clear scope dan rules of engagement
- Maintain detailed documentation
- Use standardized methodologies
- Regular training dan certification
- Koordinasi dengan IT team`,
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                    order: 3,
                    courseId: course2.id
                }
            ]
        });
        // Tambah quiz untuk Ethical Hacking
        await prisma.quiz.createMany({
            data: [
                {
                    question: 'Apa perbedaan utama antara Vulnerability Assessment dan Penetration Testing?',
                    answer: 0,
                    courseId: course2.id
                },
                {
                    question: 'Tool manakah yang paling umum digunakan untuk network discovery?',
                    answer: 2,
                    courseId: course2.id
                },
                {
                    question: 'Fase pertama dalam metodologi ethical hacking adalah?',
                    answer: 1,
                    courseId: course2.id
                }
            ]
        });
        // Tambah options untuk quiz
        const ethicalQuizzes = await prisma.quiz.findMany({
            where: { courseId: course2.id }
        });
        if (ethicalQuizzes[0]) {
            await prisma.quizOption.createMany({
                data: [
                    { text: 'VA mengidentifikasi kerentanan, PT mengeksploitasi kerentanan', order: 0, quizId: ethicalQuizzes[0].id },
                    { text: 'VA mengeksploitasi, PT mengidentifikasi', order: 1, quizId: ethicalQuizzes[0].id },
                    { text: 'Tidak ada perbedaan', order: 2, quizId: ethicalQuizzes[0].id },
                    { text: 'VA untuk external, PT untuk internal', order: 3, quizId: ethicalQuizzes[0].id }
                ]
            });
        }
        if (ethicalQuizzes[1]) {
            await prisma.quizOption.createMany({
                data: [
                    { text: 'Wireshark', order: 0, quizId: ethicalQuizzes[1].id },
                    { text: 'Metasploit', order: 1, quizId: ethicalQuizzes[1].id },
                    { text: 'Nmap', order: 2, quizId: ethicalQuizzes[1].id },
                    { text: 'Burp Suite', order: 3, quizId: ethicalQuizzes[1].id }
                ]
            });
        }
        if (ethicalQuizzes[2]) {
            await prisma.quizOption.createMany({
                data: [
                    { text: 'Exploitation', order: 0, quizId: ethicalQuizzes[2].id },
                    { text: 'Reconnaissance', order: 1, quizId: ethicalQuizzes[2].id },
                    { text: 'Scanning', order: 2, quizId: ethicalQuizzes[2].id },
                    { text: 'Reporting', order: 3, quizId: ethicalQuizzes[2].id }
                ]
            });
        }
        console.log('✅ Berhasil menambahkan materi dan quiz untuk course "Ethical Hacking"');
    }
    console.log('🎉 Semua data contoh berhasil ditambahkan!');
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
