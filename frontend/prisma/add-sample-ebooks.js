// prisma/add-sample-ebooks.js - Menambahkan sample e-book
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  console.log('📚 Menambahkan sample e-book...')

  // Cari admin user
  const admin = await prisma.user.findFirst({
    where: {
      role: 'admin'
    }
  })

  if (!admin) {
    console.log('❌ Admin user tidak ditemukan')
    return
  }

  // Tambah sample e-books
  const sampleEbooks = [
    {
      title: 'Panduan Keamanan Siber TNI AU',
      description: 'Panduan lengkap implementasi keamanan siber di lingkungan TNI Angkatan Udara termasuk best practices dan standar operasional.',
      author: 'Tim Cyber Security TNI AU',
      category: 'Cyber Security',
      fileName: 'panduan-keamanan-siber-tni-au.pdf',
      filePath: '/uploads/ebooks/panduan-keamanan-siber-tni-au.pdf',
      fileSize: 2458624, // ~2.4MB
      uploadedBy: admin.id,
      isPublished: true
    },
    {
      title: 'Network Security Fundamentals',
      description: 'Dasar-dasar keamanan jaringan mencakup firewall, IDS/IPS, VPN, dan monitoring jaringan untuk infrastruktur militer.',
      author: 'Kolonel Cyber Command',
      category: 'Network Security',
      fileName: 'network-security-fundamentals.pdf',
      filePath: '/uploads/ebooks/network-security-fundamentals.pdf',
      fileSize: 3247156, // ~3.2MB
      uploadedBy: admin.id,
      isPublished: true
    },
    {
      title: 'Digital Forensics for Military',
      description: 'Teknik forensik digital khusus untuk investigasi insiden keamanan di lingkungan militer dan pertahanan.',
      author: 'Dr. Cyber Forensics Specialist',
      category: 'Digital Forensics',
      fileName: 'digital-forensics-military.pdf',
      filePath: '/uploads/ebooks/digital-forensics-military.pdf',
      fileSize: 4789123, // ~4.8MB
      uploadedBy: admin.id,
      isPublished: true
    },
    {
      title: 'Ethical Hacking & Penetration Testing',
      description: 'Metodologi ethical hacking dan penetration testing untuk audit keamanan sistem TNI AU.',
      author: 'Certified Ethical Hacker TNI',
      category: 'Ethical Hacking',
      fileName: 'ethical-hacking-pentest.pdf',
      filePath: '/uploads/ebooks/ethical-hacking-pentest.pdf',
      fileSize: 5642891, // ~5.6MB
      uploadedBy: admin.id,
      isPublished: true
    },
    {
      title: 'Information Security Management',
      description: 'Manajemen keamanan informasi sesuai standar ISO 27001 dan regulasi khusus militer.',
      author: 'ISO 27001 Lead Auditor',
      category: 'Information Security',
      fileName: 'information-security-management.pdf',
      filePath: '/uploads/ebooks/information-security-management.pdf',
      fileSize: 3895641, // ~3.9MB
      uploadedBy: admin.id,
      isPublished: true
    },
    {
      title: 'Cyber Risk Management Framework',
      description: 'Framework manajemen risiko siber untuk organisasi militer dengan fokus pada threat assessment dan mitigation.',
      author: 'Risk Management Expert',
      category: 'Risk Management',
      fileName: 'cyber-risk-management.pdf',
      filePath: '/uploads/ebooks/cyber-risk-management.pdf',
      fileSize: 2743890, // ~2.7MB
      uploadedBy: admin.id,
      isPublished: false // Draft
    }
  ]

  for (const ebookData of sampleEbooks) {
    try {
      const ebook = await prisma.ebook.create({
        data: ebookData
      })
      console.log(`✅ Berhasil menambahkan: ${ebook.title}`)
    } catch (error) {
      console.log(`❌ Gagal menambahkan: ${ebookData.title}`, error.message)
    }
  }

  console.log('\n📊 Summary:')
  console.log(`   - ${sampleEbooks.length} e-book sample`)
  console.log(`   - ${sampleEbooks.filter(e => e.isPublished).length} published`)
  console.log(`   - ${sampleEbooks.filter(e => !e.isPublished).length} draft`)
  console.log('\n🎯 E-book berhasil ditambahkan! Silakan test halaman /ebooks')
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
