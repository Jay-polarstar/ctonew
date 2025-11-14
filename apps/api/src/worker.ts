import { prisma } from './prisma'

async function main (): Promise<void> {
  console.log('Worker started')
  // Placeholder worker loop
  // Keeps the process alive
  setInterval(() => {
    void prisma.$queryRaw`SELECT 1` // no-op to keep connection warm
  }, 60000)
}

main().catch(err => {
  console.error('Worker error:', err)
  process.exit(1)
})
