import type { Request, Response } from 'express'
import { subDays } from 'date-fns'
import { prisma } from '../prisma'

export async function getWeakTopics (_req: Request, res: Response): Promise<void> {
  try {
    const thirtyDaysAgo = subDays(new Date(), 30)

    const topics = await prisma.topicTag.findMany({
      include: {
        flashcards: {
          include: {
            reviewLogs: {
              where: {
                reviewedAt: {
                  gte: thirtyDaysAgo
                }
              }
            }
          }
        }
      }
    })

    const topicSummaries = topics.map(topic => {
      const reviews = topic.flashcards.flatMap(fc => fc.reviewLogs)
      const total = reviews.length
      const correct = reviews.filter(r => r.grade >= 3).length
      const lapses = reviews.filter(r => r.grade <= 2).length
      const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100)

      return {
        name: topic.name,
        totalReviews: total,
        accuracy,
        lapses
      }
    }).sort((a, b) => {
      if (a.accuracy === b.accuracy) {
        return b.lapses - a.lapses
      }
      return a.accuracy - b.accuracy
    })

    res.json({ weakTopics: topicSummaries })
  } catch (error) {
    console.error('Weak topics error:', error)
    res.status(500).json({ error: 'Failed to load weak topics' })
  }
}

export async function getProgressSummary (_req: Request, res: Response): Promise<void> {
  try {
    const now = new Date()
    const sevenDaysAgo = subDays(now, 7)

    const [dueCount, recentReviews, topics] = await Promise.all([
      prisma.flashcard.count({
        where: {
          nextReview: { lte: now }
        }
      }),
      prisma.reviewLog.findMany({
        where: {
          reviewedAt: {
            gte: sevenDaysAgo
          }
        },
        orderBy: { reviewedAt: 'asc' }
      }),
      prisma.topicTag.findMany({
        include: {
          flashcards: {
            include: {
              reviewLogs: true
            }
          }
        }
      })
    ])

    const reviewsPerDay = Array.from({ length: 7 }).map((_, idx) => {
      const date = subDays(now, idx)
      const count = recentReviews.filter(log => 
        log.reviewedAt.toDateString() === date.toDateString()
      ).length
      return {
        date: date.toISOString().split('T')[0],
        count
      }
    }).reverse()

    const topicSummaries = topics.map(topic => {
      const logs = topic.flashcards.flatMap(fc => fc.reviewLogs)
      const total = logs.length
      const correct = logs.filter(r => r.grade >= 3).length
      const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100)

      const due = topic.flashcards.filter(fc => fc.nextReview <= now).length

      return {
        name: topic.name,
        due,
        accuracy
      }
    })

    res.json({
      dueCount,
      lastSevenDays: reviewsPerDay,
      topics: topicSummaries
    })
  } catch (error) {
    console.error('Progress summary error:', error)
    res.status(500).json({ error: 'Failed to load progress summary' })
  }
}
