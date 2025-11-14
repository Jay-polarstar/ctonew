import type { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma'
import { extractFromBuffer, downloadAndExtract } from '../services/ingestion'
import { chunkText } from '../services/chunking'
import { config } from '../config'
import { enqueueIngest, isQueueEnabled } from '../queues'

const urlImportSchema = z.object({
  url: z.string().url(),
  type: z.enum(['pdf', 'txt']),
  topics: z.array(z.string()).optional()
})

export async function importDocument (req: Request, res: Response): Promise<void> {
  try {
    let ingested
    let filename
    let topics: string[] = []
    let type: 'pdf' | 'txt' = 'pdf'

    if (req.file != null) {
      const file = req.file
      filename = file.originalname
      type = filename.endsWith('.pdf') ? 'pdf' : 'txt'
      topics = req.body.topics != null ? JSON.parse(req.body.topics) : []
      ingested = await extractFromBuffer(file.buffer, type)
    } else {
      const parsed = urlImportSchema.parse(req.body)
      filename = parsed.url.split('/').pop() ?? 'document'
      topics = parsed.topics ?? []
      type = parsed.type
      ingested = await downloadAndExtract(parsed.url, parsed.type)
    }

    const useQueue = isQueueEnabled()

    const document = await prisma.document.create({
      data: {
        filename,
        sourceUrl: req.body.url,
        type: type,
        status: useQueue ? 'queued' : 'processing'
      }
    })

    if (useQueue) {
      await enqueueIngest({ documentId: document.id, content: ingested.content, topics, type })
      res.status(201).json({
        id: document.id,
        filename: document.filename,
        status: 'queued',
        topics
      })
      return
    }

    const chunks = chunkText(ingested.content, config.maxChunkTokens, config.chunkOverlap)
    await prisma.chunk.createMany({
      data: chunks.map(chunk => ({
        documentId: document.id,
        content: chunk.content,
        startPos: chunk.startPos,
        endPos: chunk.endPos,
        tokenCount: chunk.tokenCount,
        chunkIndex: chunk.chunkIndex
      }))
    })

    const topicTags = await Promise.all(
      topics.map(async name => {
        return await prisma.topicTag.upsert({
          where: { name },
          create: { name },
          update: {}
        })
      })
    )

    await prisma.document.update({
      where: { id: document.id },
      data: {
        status: 'ready',
        processedAt: new Date()
      }
    })

    res.status(201).json({
      id: document.id,
      filename: document.filename,
      status: 'ready',
      chunkCount: chunks.length,
      topics: topicTags.map(t => t.name)
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors })
      return
    }
    console.error('Import error:', error)
    res.status(500).json({ error: 'Failed to import document' })
  }
}
