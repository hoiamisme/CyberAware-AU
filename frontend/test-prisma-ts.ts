import { getPrismaClient } from './src/lib/prisma';

async function testPrisma() {
  console.log('🔄 Testing Prisma connection...');
  
  try {
    const prisma = await getPrismaClient();
    console.log('✅ Prisma client obtained successfully');
    
    // Test a simple query
    const userCount = await prisma.user.count();
    console.log(`✅ User count query successful: ${userCount} users`);
    
    console.log('✅ All Prisma tests passed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Prisma test failed:', error);
    process.exit(1);
  }
}

testPrisma();