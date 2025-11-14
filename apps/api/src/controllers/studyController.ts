import type { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma'
import { applyReview } from '../services/scheduler'

const reviewSchema = z.object({
  flashcardId: z.string().uuid(),
  grade: z.number().int().min(0).max(5),
  timeTaken: z.number().int().positive().optional()
})

export async function getDueFlashcards (req: Request, res: Response): Promise<void> {
  try {
    const topic = z.string().optional().parse(req.query.topic)
    const limit = z.coerce.number().int().positive().default(20).parse(req.query.limit)

    const now = new Date()
    const where: any = {
      nextReview: { lte: now }
    }

    if (topic != null) {
      where.topics = {
        some: { name: topic }
      }
    }

    const flashcards = await prisma.flashcard.findMany({
      where,
      take: limit,
      orderBy: { nextReview: 'asc' },
      include: {
        topics: true,
        reviewLogs: {
          orderBy: { reviewedAt: 'desc' },
          take: 5
        }
      }
    })

    res.json({
      due: flashcards.length,
      flashcards: flashcards.map(fc => ({
        id: fc.id,
        front: fc.front,
        back: fc.back,
        style: fc.style,
        topics: fc.topics.map(t => t.name),
        nextReview: fc.nextReview,
        repetition: fc.repetition,
        recentReviews: fc.reviewLogs.length
      }))
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors })
      return
    }
    console.error('Get due flashcards error:', error)
    res.status(500).json({ error: 'Failed to fetch due flashcards' })
  }
}

export async function reviewFlashcard (req: Request, res: Response): Promise<void> {
  try {
    const { flashcardId, grade, timeTaken } = reviewSchema.parse(req.body)

    const flashcard = await prisma.flashcard.findUnique({
      where: { id: flashcardId },
      include: { reviewLogs: true }
    })

    if (flashcard == null) {
      res.status(404).json({ error: 'Flashcard not found' })
      return
    }

    const newState = applyReview(flashcard, grade)

    const [updated] = await prisma.$transaction([
      prisma.flashcard.update({
        where: { id: flashcardId },
        data: {
          easeFactor: newState.easeFactor,
          interval: newState.interval,
          repetition: newState.repetition,
          nextReview: newState.nextReview
        }
      }),
      prisma.reviewLog.create({
        data: {
          flashcardId,
          grade,
          timeTaken: timeTaken ?? null
        }
      })
    ])

    res.json({
      flashcardId: updated.id,
      nextReview: updated.nextReview,
      interval: updated.interval,
      repetition: updated.repetition
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors })
      return
    }
    console.error('Review error:', error)
    res.status(500).json({ error: 'Failed to record review' })
  }
}
