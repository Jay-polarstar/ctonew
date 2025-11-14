import request from 'supertest'
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { execSync } from 'child_process'

process.env.ADMIN_TOKEN = 'test-token'
process.env.DATABASE_URL = 'file:./integration-test.db'

import { createApp } from '../src/app'
import { prisma } from '../src/prisma'

const app = createApp()

beforeAll(async () => {
  execSync('npx prisma migrate deploy --schema prisma/schema.prisma', {
    cwd: __dirname.replace(/test$/, ''),
    stdio: 'inherit'
  })
})

afterAll(async () => {
  await prisma.$executeRaw`VACUUM`
  await prisma.$disconnect()
})

beforeEach(async () => {
  await prisma.reviewLog.deleteMany()
  await prisma.flashcard.deleteMany()
  await prisma.deck.deleteMany()
  await prisma.keyPoint.deleteMany()
  await prisma.chunk.deleteMany()
  await prisma.document.deleteMany()
  await prisma.topicTag.deleteMany()
})

describe('End-to-end study flow', () => {
  it('imports document, generates content, and reviews flashcards', async () => {
    const fileBuffer = Buffer.from('Biology involves cells. Cells have membranes. Chemistry covers reactions.')

    const importResponse = await request(app)
      .post('/api/admin/import/document')
      .set('Authorization', 'Bearer test-token')
      .attach('file', fileBuffer, { filename: 'study.txt' })
      .field('topics', JSON.stringify(['Biology', 'Chemistry']))
      .expect(201)

    const documentId = importResponse.body.id
    expect(documentId).toBeDefined()

    const kpResponse = await request(app)
      .post('/api/admin/generate/keypoints')
      .set('Authorization', 'Bearer test-token')
      .send({ documentId, topics: ['Biology'], maxPerTopic: 5 })
      .expect(200)

    expect(kpResponse.body.keyPointCount).toBeGreaterThan(0)

    const fcResponse = await request(app)
      .post('/api/admin/generate/flashcards')
      .set('Authorization', 'Bearer test-token')
      .send({ documentId, topics: ['Biology'], style: 'qna' })
      .expect(200)

    expect(fcResponse.body.flashcardCount).toBeGreaterThan(0)

    const dueResponse = await request(app)
      .get('/api/study/due')
      .expect(200)

    expect(dueResponse.body.flashcards.length).toBeGreaterThan(0)

    const flashcardId = dueResponse.body.flashcards[0].id

    await request(app)
      .post('/api/study/review')
      .send({ flashcardId, grade: 4 })
      .expect(200)

    const weakTopics = await request(app)
      .get('/api/progress/weak-topics')
      .expect(200)

    expect(Array.isArray(weakTopics.body.weakTopics)).toBe(true)
  })
})
