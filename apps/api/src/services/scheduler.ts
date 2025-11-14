import type { Flashcard, ReviewLog } from '@prisma/client'

export interface ReviewResult {
  flashcard: Flashcard
  review: Omit<ReviewLog, 'id'>
}

const MIN_EASE = 1.3

export interface SchedulingState {
  easeFactor: number
  interval: number
  repetition: number
  lapses: number
  nextReview: Date
}

export function applyReview (
  card: Flashcard & { reviewLogs?: ReviewLog[] },
  grade: number,
  now: Date = new Date()
): SchedulingState {
  let easeFactor = card.easeFactor ?? 2.5
  let interval = card.interval ?? 0
  let repetition = card.repetition ?? 0
  const lapses = card.reviewLogs?.filter(log => log.grade <= 2).length ?? 0

  if (grade < 3) {
    repetition = 0
    interval = 1
  } else {
    if (repetition === 0) {
      interval = 1
      repetition = 1
    } else if (repetition === 1) {
      interval = 6
      repetition = 2
    } else {
      interval = Math.round(interval * easeFactor)
      repetition += 1
    }
  }

  easeFactor = Math.max(
    MIN_EASE,
    easeFactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02))
  )

  const nextReview = new Date(now.getTime())
  nextReview.setDate(nextReview.getDate() + interval)

  return {
    easeFactor,
    interval,
    repetition,
    lapses: grade < 3 ? lapses + 1 : lapses,
    nextReview
  }
}
