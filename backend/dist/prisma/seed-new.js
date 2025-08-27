"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcrypt");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding database...');
    await prisma.certificate.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.quizOption.deleteMany();
    await prisma.quiz.deleteMany();
    await prisma.chapter.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('user123', 10);
    const admin = await prisma.user.create({
        data: {
            name: 'Administrator CyberAware',
            email: 'admin@cyberaware.tni.mil.id',
            password: adminPassword,
            role: 'admin',
            rank: 'Kolonel',
            unit: 'Pusat Siber TNI AU'
        },
    });
    const demoUser = await prisma.user.create({
        data: {
            name: 'Prajurit Demo',
            email: 'user@cyberaware.tni.mil.id',
            password: userPassword,
            role: 'student',
            rank: 'Sersan',
            unit: 'Squadron 14'
        },
    });
    const course1 = await prisma.course.create({
        data: {
            title: 'Dasar Keamanan Jaringan',
            description: 'Belajar dasar keamanan jaringan dan firewall untuk pemula.',
            level: 'Pemula',
            duration: '2 jam',
            chapters: {
                create: [
                    {
                        title: 'Pengantar Keamanan Jaringan',
                        content: 'Keamanan jaringan adalah perlindungan terhadap data dan sistem dari ancaman digital seperti malware, phishing, dan serangan DDoS. Dalam era digital ini, keamanan jaringan menjadi sangat penting untuk melindungi informasi sensitif dan menjaga integritas sistem.',
                        videoUrl: 'https://www.youtube.com/embed/1zT1gFQh3pA',
                        order: 1
                    },
                    {
                        title: 'Jenis-jenis Ancaman',
                        content: 'Ancaman jaringan meliputi virus, worm, trojan, ransomware, dan serangan man-in-the-middle. Setiap jenis ancaman memiliki karakteristik dan cara kerja yang berbeda, sehingga memerlukan strategi pertahanan yang spesifik.',
                        videoUrl: 'https://www.youtube.com/embed/2Vv-BfVoq4g',
                        order: 2
                    },
                    {
                        title: 'Firewall dan Proteksi',
                        content: 'Firewall adalah perangkat yang memfilter lalu lintas jaringan berdasarkan aturan keamanan yang telah ditetapkan. Firewall dapat berupa hardware atau software yang berfungsi sebagai barrier antara jaringan internal dan eksternal.',
                        videoUrl: 'https://www.youtube.com/embed/3JZ_D3ELwOQ',
                        order: 3
                    }
                ]
            },
            quizzes: {
                create: [
                    {
                        question: 'Apa fungsi utama firewall?',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Menyimpan data', order: 0 },
                                { text: 'Memfilter lalu lintas jaringan', order: 1 },
                                { text: 'Menghapus virus', order: 2 },
                                { text: 'Mengelola user', order: 3 }
                            ]
                        }
                    },
                    {
                        question: 'Ancaman umum di jaringan adalah...',
                        answer: 0,
                        options: {
                            create: [
                                { text: 'Phishing', order: 0 },
                                { text: 'Backup', order: 1 },
                                { text: 'Update', order: 2 },
                                { text: 'Installasi', order: 3 }
                            ]
                        }
                    },
                    {
                        question: 'Keamanan jaringan bertujuan untuk...',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Meningkatkan kecepatan', order: 0 },
                                { text: 'Melindungi data', order: 1 },
                                { text: 'Menambah user', order: 2 },
                                { text: 'Mengurangi biaya', order: 3 }
                            ]
                        }
                    },
                    {
                        question: 'Apa itu malware?',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Software yang baik', order: 0 },
                                { text: 'Software berbahaya', order: 1 },
                                { text: 'Antivirus', order: 2 },
                                { text: 'Sistem operasi', order: 3 }
                            ]
                        }
                    },
                    {
                        question: 'DDoS adalah singkatan dari...',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Data Denial of Service', order: 0 },
                                { text: 'Distributed Denial of Service', order: 1 },
                                { text: 'Direct Denial of Service', order: 2 },
                                { text: 'Digital Denial of Service', order: 3 }
                            ]
                        }
                    }
                ]
            }
        }
    });
    const course2 = await prisma.course.create({
        data: {
            title: 'Ethical Hacking',
            description: 'Teknik hacking etis dan penetration testing untuk profesional.',
            level: 'Menengah',
            duration: '4 jam',
            chapters: {
                create: [
                    {
                        title: 'Pengantar Ethical Hacking',
                        content: 'Ethical hacking adalah praktik menggunakan teknik hacking untuk mengidentifikasi kerentanan sistem dengan izin. Para ethical hacker bekerja untuk menemukan celah keamanan sebelum penyerang jahat menemukannya.',
                        videoUrl: 'https://www.youtube.com/embed/4kGvlESGvbs',
                        order: 1
                    },
                    {
                        title: 'Reconnaissance & Scanning',
                        content: 'Tahap pengumpulan informasi dan pemindaian jaringan untuk mengidentifikasi target dan kerentanan. Proses ini meliputi passive reconnaissance, active reconnaissance, dan vulnerability scanning.',
                        videoUrl: 'https://www.youtube.com/embed/5JZ_D3ELwOQ',
                        order: 2
                    },
                    {
                        title: 'Vulnerability Assessment',
                        content: 'Proses identifikasi, klasifikasi, dan prioritas kerentanan dalam sistem komputer. Assessment ini membantu organisasi memahami risiko keamanan dan mengambil tindakan yang tepat.',
                        videoUrl: 'https://www.youtube.com/embed/6JZ_D3ELwOQ',
                        order: 3
                    },
                    {
                        title: 'Penetration Testing',
                        content: 'Simulasi serangan terhadap sistem untuk mengevaluasi keamanan. Pentest dilakukan secara terkontrol untuk mengidentifikasi kerentanan yang dapat dieksploitasi oleh penyerang.',
                        videoUrl: 'https://www.youtube.com/embed/7JZ_D3ELwOQ',
                        order: 4
                    }
                ]
            },
            quizzes: {
                create: [
                    {
                        question: 'Apa itu ethical hacking?',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Hacking ilegal', order: 0 },
                                { text: 'Hacking dengan izin untuk keamanan', order: 1 },
                                { text: 'Mencuri data', order: 2 },
                                { text: 'Merusak sistem', order: 3 }
                            ]
                        }
                    },
                    {
                        question: 'Tahap pertama dalam ethical hacking?',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Exploitation', order: 0 },
                                { text: 'Reconnaissance', order: 1 },
                                { text: 'Post-exploitation', order: 2 },
                                { text: 'Reporting', order: 3 }
                            ]
                        }
                    },
                    {
                        question: 'Vulnerability assessment bertujuan untuk...',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Merusak sistem', order: 0 },
                                { text: 'Mengidentifikasi kerentanan', order: 1 },
                                { text: 'Mencuri password', order: 2 },
                                { text: 'Mematikan firewall', order: 3 }
                            ]
                        }
                    }
                ]
            }
        }
    });
    const course3 = await prisma.course.create({
        data: {
            title: 'Cyber Forensics',
            description: 'Investigasi digital dan analisis bukti cyber crime.',
            level: 'Lanjutan',
            duration: '6 jam',
            chapters: {
                create: [
                    {
                        title: 'Pengantar Digital Forensics',
                        content: 'Digital forensics adalah proses mengidentifikasi, mengekstrak, dan menganalisis bukti digital. Bidang ini sangat penting dalam investigasi cyber crime dan pemulihan data yang hilang atau rusak.',
                        videoUrl: 'https://www.youtube.com/embed/7JZ_D3ELwOQ',
                        order: 1
                    },
                    {
                        title: 'Chain of Custody',
                        content: 'Prosedur dokumentasi yang memastikan integritas bukti digital dari pengumpulan hingga persidangan. Chain of custody sangat penting untuk memastikan bukti dapat diterima di pengadilan.',
                        videoUrl: 'https://www.youtube.com/embed/8JZ_D3ELwOQ',
                        order: 2
                    },
                    {
                        title: 'Tools dan Teknik',
                        content: 'Penggunaan tools seperti EnCase, FTK, dan Autopsy untuk analisis forensik digital. Setiap tool memiliki kelebihan dan fungsi spesifik dalam proses investigasi digital.',
                        videoUrl: 'https://www.youtube.com/embed/9JZ_D3ELwOQ',
                        order: 3
                    }
                ]
            },
            quizzes: {
                create: [
                    {
                        question: 'Apa itu digital forensics?',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Mencari file', order: 0 },
                                { text: 'Analisis bukti digital', order: 1 },
                                { text: 'Backup data', order: 2 },
                                { text: 'Install software', order: 3 }
                            ]
                        }
                    },
                    {
                        question: 'Chain of custody penting untuk...',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Mempercepat analisis', order: 0 },
                                { text: 'Memastikan integritas bukti', order: 1 },
                                { text: 'Mengurangi biaya', order: 2 },
                                { text: 'Mempermudah akses', order: 3 }
                            ]
                        }
                    },
                    {
                        question: 'Tool forensik yang populer adalah...',
                        answer: 1,
                        options: {
                            create: [
                                { text: 'Microsoft Word', order: 0 },
                                { text: 'EnCase', order: 1 },
                                { text: 'Adobe Photoshop', order: 2 },
                                { text: 'Google Chrome', order: 3 }
                            ]
                        }
                    }
                ]
            }
        }
    });
    await prisma.enrollment.create({
        data: {
            userId: demoUser.id,
            courseId: course1.id,
            progress: 50,
            status: 'in_progress',
        },
    });
    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Sample Accounts Created:');
    console.log('👨‍💼 Admin: admin@cyberaware.tni.mil.id / admin123');
    console.log('👨‍✈️ Demo User: user@cyberaware.tni.mil.id / user123');
    console.log('\n📚 Courses Created:');
    console.log('🛡️ Dasar Keamanan Jaringan (Pemula)');
    console.log('🔍 Ethical Hacking (Menengah)');
    console.log('🏭 Cyber Forensics (Lanjutan)');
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
//# sourceMappingURL=seed-new.js.map