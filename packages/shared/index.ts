export const QUEUES = {
  INGEST: 'ingestQueue',
  KEYPOINT: 'keypointQueue',
  FLASHCARD: 'flashcardQueue'
} as const

export type QueueName = typeof QUEUES[keyof typeof QUEUES]
