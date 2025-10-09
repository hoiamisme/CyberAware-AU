// prisma/seed-pimpinan.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding pimpinan account...');

  // Check if pimpinan already exists
  const existingPimpinan = await prisma.user.findUnique({
    where: { email: 'pimpinan@tni.au.mil.id' }
  });

  if (existingPimpinan) {
    console.log('✅ Pimpinan account already exists');
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash('pimpinan123', 10);

  // Create pimpinan account
  const pimpinan = await prisma.user.create({
    data: {
      name: 'Pimpinan TNI AU',
      email: 'pimpinan@tni.au.mil.id',
      password: hashedPassword,
      role: 'pimpinan',
      rank: 'Marsekal',
      unit: 'Mabes TNI AU',
      position: 'Kepala Staf',
      phone: '+62-21-12345678',
      bio: 'Pimpinan Tertinggi Cyber Awareness Program TNI AU'
    }
  });

  console.log('✅ Pimpinan account created:', {
    id: pimpinan.id,
    name: pimpinan.name,
    email: pimpinan.email,
    role: pimpinan.role
  });

  console.log('\n📝 Login credentials:');
  console.log('Email: pimpinan@tni.au.mil.id');
  console.log('Password: pimpinan123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding pimpinan:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
