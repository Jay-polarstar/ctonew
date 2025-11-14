import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main () {
  const doc = await prisma.document.create({
    data: {
      filename: 'sample.txt',
      type: 'txt',
      status: 'ready'
    }
  })

  await prisma.chunk.create({
    data: {
      documentId: doc.id,
      content: 'Sample content about biology and chemistry.',
      startPos: 0,
      endPos: 45,
      tokenCount: 8,
      chunkIndex: 0
    }
  })

  const bio = await prisma.topicTag.upsert({ where: { name: 'Biology' }, update: {}, create: { name: 'Biology' } })
  const chem = await prisma.topicTag.upsert({ where: { name: 'Chemistry' }, update: {}, create: { name: 'Chemistry' } })

  const kp = await prisma.keyPoint.create({
    data: {
      documentId: doc.id,
      chunkId: (await prisma.chunk.findFirstOrThrow({ where: { documentId: doc.id } })).id,
      content: 'Cells have membranes',
      importance: 5,
      topics: { connect: [{ id: bio.id }, { id: chem.id }] }
    }
  })

  await prisma.flashcard.create({
    data: {
      documentId: doc.id,
      keyPointId: kp.id,
      front: 'What do cells have?',
      back: 'Cells have membranes',
      style: 'qna'
    }
  })

  console.log('Seed data created')
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })
