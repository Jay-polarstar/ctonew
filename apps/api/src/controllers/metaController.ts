import type { Request, Response } from 'express'
import { prisma } from '../prisma'

export async function listDocuments (_req: Request, res: Response): Promise<void> {
  try {
    const documents = await prisma.document.findMany({
      orderBy: { uploadedAt: 'desc' }
    })

    res.json({
      documents: documents.map(doc => ({
        id: doc.id,
        filename: doc.filename,
        type: doc.type,
        status: doc.status,
        uploadedAt: doc.uploadedAt,
        processedAt: doc.processedAt
      }))
    })
  } catch (error) {
    console.error('List documents error:', error)
    res.status(500).json({ error: 'Failed to load documents' })
  }
}

export async function listTopics (_req: Request, res: Response): Promise<void> {
  try {
    const topics = await prisma.topicTag.findMany({
      orderBy: { name: 'asc' }
    })

    res.json({
      topics: topics.map(topic => ({
        id: topic.id,
        name: topic.name
      }))
    })
  } catch (error) {
    console.error('List topics error:', error)
    res.status(500).json({ error: 'Failed to load topics' })
  }
}
