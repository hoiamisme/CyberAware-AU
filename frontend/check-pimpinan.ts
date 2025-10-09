import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking for pimpinan user...\n');
  
  // Check if pimpinan user exists
  const existingPimpinan = await prisma.user.findFirst({
    where: { role: 'pimpinan' }
  });

  if (existingPimpinan) {
    console.log('✅ Pimpinan user found:');
    console.log('   ID:', existingPimpinan.id);
    console.log('   Email:', existingPimpinan.email);
    console.log('   Name:', existingPimpinan.name);
    console.log('   Rank:', existingPimpinan.rank);
    console.log('   Unit:', existingPimpinan.unit);
    console.log('   Role:', existingPimpinan.role);
  } else {
    console.log('❌ No pimpinan user found. Creating one...\n');
    
    // Create pimpinan user
    const hashedPassword = await bcrypt.hash('pimpinan123', 10);
    
    const newPimpinan = await prisma.user.create({
      data: {
        name: 'Marsekal TNI John Doe',
        email: 'pimpinan@tni.au.mil.id',
        password: hashedPassword,
        role: 'pimpinan',
        rank: 'Marsekal TNI',
        unit: 'Mabes TNI AU',
        position: 'Kepala Staf Angkatan Udara',
        phone: '021-12345678',
      },
    });

    console.log('✅ Pimpinan user created:');
    console.log('   ID:', newPimpinan.id);
    console.log('   Email:', newPimpinan.email);
    console.log('   Password: pimpinan123');
    console.log('   Name:', newPimpinan.name);
    console.log('   Rank:', newPimpinan.rank);
  }

  // Check all users
  console.log('\n📊 All users by role:');
  const usersByRole = await prisma.user.groupBy({
    by: ['role'],
    _count: true,
  });
  
  for (const group of usersByRole) {
    console.log(`   ${group.role}: ${group._count} users`);
  }
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
