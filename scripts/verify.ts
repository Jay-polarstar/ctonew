/* eslint-disable no-console */
import 'dotenv/config'
import { readFile } from 'fs/promises'
import * as path from 'path'

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

async function main(): Promise<void> {
  const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? 'changeme'
  const API_URL_ENV = process.env.API_URL ?? 'http://localhost:4000/api'
  const baseApi = API_URL_ENV.replace(/\/$/, '')
  const apiUrl = new URL(baseApi)
  const origin = apiUrl.origin

  const headersAuth = { Authorization: `Bearer ${ADMIN_TOKEN}` }

  // a) Health check
  const healthUrl = `${origin}/healthz`
  const healthRes = await fetch(healthUrl)
  if (!healthRes.ok) {
    throw new Error(`Health check failed: ${healthRes.status} ${healthRes.statusText}`)
  }
  console.log(`Health check OK at ${healthUrl}`)

  // b) Import document
  const samplePath = path.resolve(__dirname, '../samples/sample.txt')
  const buffer = await readFile(samplePath)
  const form = new FormData()
  const blob = new Blob([buffer], { type: 'text/plain' })
  form.append('file', blob, 'sample.txt')
  form.append('topics', JSON.stringify(['Cardiology']))

  const importRes = await fetch(`${baseApi}/admin/import/document`, {
    method: 'POST',
    headers: headersAuth,
    body: form,
  })
  if (!importRes.ok) {
    const text = await importRes.text()
    throw new Error(`Import failed: ${importRes.status} ${importRes.statusText} - ${text}`)
  }
  const imported = await importRes.json() as { id: string, chunkCount: number }
  const documentId = imported.id
  console.log(`Imported document ${documentId} with ${imported.chunkCount} chunks`)

  // c) Generate keypoints
  const kpRes = await fetch(`${baseApi}/admin/generate/keypoints`, {
    method: 'POST',
    headers: { ...headersAuth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ documentId, topics: ['Cardiology'], maxPerTopic: 5 })
  })
  if (!kpRes.ok) {
    const text = await kpRes.text()
    throw new Error(`Keypoint generation failed: ${kpRes.status} ${kpRes.statusText} - ${text}`)
  }
  const kp = await kpRes.json() as { keyPointCount: number }
  console.log(`Generated ${kp.keyPointCount} keypoints`)

  // d) Generate flashcards
  const fcRes = await fetch(`${baseApi}/admin/generate/flashcards`, {
    method: 'POST',
    headers: { ...headersAuth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ documentId, topics: ['Cardiology'], style: 'qna', perKeypoint: 1 })
  })
  if (!fcRes.ok) {
    const text = await fcRes.text()
    throw new Error(`Flashcard generation failed: ${fcRes.status} ${fcRes.statusText} - ${text}`)
  }
  const fc = await fcRes.json() as { flashcardCount: number }
  console.log(`Generated ${fc.flashcardCount} flashcards`)

  // e) Poll due
  const dueUrl = `${baseApi}/study/due?topic=Cardiology&limit=5`
  const start = Date.now()
  let dueCount = 0
  while (Date.now() - start < 90_000) {
    const dueRes = await fetch(dueUrl)
    if (dueRes.ok) {
      const due = await dueRes.json() as { due: number }
      dueCount = due.due
      if (dueCount >= 1) break
    }
    await sleep(2000)
  }

  if (dueCount < 1) {
    throw new Error('Timed out waiting for due flashcards (expected at least 1)')
  }

  // f) Print PASS with counts
  console.log(`PASS: keypoints=${kp.keyPointCount}, flashcards=${fc.flashcardCount}, due=${dueCount}`)
}

main().catch((err) => {
  console.error('FAIL:', err?.message ?? err)
  process.exit(1)
})
