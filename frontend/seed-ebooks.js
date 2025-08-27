// seed-ebooks.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedEbooks() {
  try {
    // Check if admin user exists
    const adminUser = await prisma.user.findFirst({
      where: { role: 'admin' }
    });
    
    if (!adminUser) {
      console.log('No admin user found');
      return;
    }
    
    console.log('Admin user found:', adminUser.name);
    
    // Check if ebooks already exist
    const existingEbooks = await prisma.ebook.count();
    if (existingEbooks > 0) {
      console.log('E-books already exist:', existingEbooks);
      return;
    }
    
    // Create sample ebooks
    const ebooks = await prisma.ebook.createMany({
      data: [
        {
          title: 'Pengantar Cyber Security untuk TNI AU',
          description: 'Panduan dasar keamanan siber untuk personel TNI AU',
          author: 'Tim Cyber Security TNI AU',
          category: 'Cyber Security',
          fileName: 'cyber-security-basics.pdf',
          filePath: '/uploads/ebooks/cyber-security-basics.pdf',
          fileSize: 2048576,
          uploadedBy: adminUser.id,
          isPublished: true
        },
        {
          title: 'Advanced Network Security',
          description: 'Keamanan jaringan tingkat lanjut untuk infrastruktur militer',
          author: 'Kolonel Cyber TNI AU',
          category: 'Network Security',
          fileName: 'advanced-network-security.pdf',
          filePath: '/uploads/ebooks/advanced-network-security.pdf',
          fileSize: 3145728,
          uploadedBy: adminUser.id,
          isPublished: true
        },
        {
          title: 'Incident Response Procedures',
          description: 'Prosedur tanggap darurat cyber untuk operasi militer',
          author: 'Tim Response TNI AU',
          category: 'Incident Response',
          fileName: 'incident-response.pdf',
          filePath: '/uploads/ebooks/incident-response.pdf',
          fileSize: 1572864,
          uploadedBy: adminUser.id,
          isPublished: false
        }
      ]
    });
    
    console.log('Sample e-books created:', ebooks.count);
  } catch (error) {
    console.error('Error seeding ebooks:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedEbooks();
