import { PrismaClient } from '@prisma/client'

export async function getPrismaClient(): Promise<PrismaClient> {
  const client = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL || 'file:./dev.db'
      }
    }
  })
  
  await client.$connect()
  return client
}

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'file:./dev.db'
    }
  }
})

export default prisma
