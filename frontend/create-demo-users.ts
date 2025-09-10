// Script untuk menambahkan demo users
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Menambahkan demo users...')

  // Hash passwords
  const adminPassword = await bcrypt.hash('admin123', 10)
  const userPassword = await bcrypt.hash('demo123', 10)

  // Create or update admin user
  const admin = await prisma.user.upsert({
    where: { id: 1 },
    update: {
      name: 'Administrator TNI AU',
      email: 'admin@tni.au.mil.id',
      password: adminPassword,
      role: 'admin',
      rank: 'Kolonel',
      unit: 'Pushardata TNI AU',
      updatedAt: new Date()
    },
    create: {
      id: 1,
      name: 'Administrator TNI AU',
      email: 'admin@tni.au.mil.id',
      password: adminPassword,
      role: 'admin',
      rank: 'Kolonel',
      unit: 'Pushardata TNI AU'
    }
  })

  // Create or update demo user
  const user = await prisma.user.upsert({
    where: { id: 2 },
    update: {
      name: 'User Demo TNI AU',
      email: 'demo@tni.au.mil.id',
      password: userPassword,
      role: 'user',
      rank: 'Kapten',
      unit: 'Skuadron 1 Lanud Halim',
      updatedAt: new Date()
    },
    create: {
      id: 2,
      name: 'User Demo TNI AU',
      email: 'demo@tni.au.mil.id',
      password: userPassword,
      role: 'user',
      rank: 'Kapten',
      unit: 'Skuadron 1 Lanud Halim'
    }
  })

  console.log('✅ Demo users created/updated:')
  console.log('👨‍💻 Admin:', admin.email, '- ID:', admin.id)
  console.log('👤 User:', user.email, '- ID:', user.id)
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
