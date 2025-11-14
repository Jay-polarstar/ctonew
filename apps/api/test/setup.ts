import { beforeAll, afterAll } from 'vitest'
import { prisma } from '../src/prisma'

beforeAll(async () => {
  process.env.DATABASE_URL = 'file:./test.db'
})

afterAll(async () => {
  await prisma.$disconnect()
})
