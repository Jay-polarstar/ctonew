type AnyQueue<T = any> = { add: (name: string, data: T, opts?: any) => Promise<any> }
import { config } from './config'

export interface IngestJobData {
  documentId: string
  content: string
  topics?: string[]
  type: 'pdf' | 'txt'
}

export interface KeypointJobData {
  documentId: string
  topics?: string[]
  maxPerTopic: number
}

export interface FlashcardJobData {
  documentId: string
  topics?: string[]
  style: 'qna' | 'cloze'
  perKeypoint: number
}

let ingestQ: AnyQueue<IngestJobData> | null = null
let keypointQ: AnyQueue<KeypointJobData> | null = null
let flashcardQ: AnyQueue<FlashcardJobData> | null = null

function getConn () {
  if (!config.redisUrl) throw new Error('REDIS_URL not configured')
  return { url: config.redisUrl }
}

function loadQueueClass (): any {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require('bullmq')
  return mod.Queue
}

export const isQueueEnabled = (): boolean => config.queue.enabled

export function getIngestQueue (): AnyQueue<IngestJobData> {
  if (!ingestQ) {
    const QueueClass = loadQueueClass()
    ingestQ = new QueueClass('ingestQueue', { connection: getConn() })
  }
  return ingestQ!
}

export function getKeypointQueue (): AnyQueue<KeypointJobData> {
  if (!keypointQ) {
    const QueueClass = loadQueueClass()
    keypointQ = new QueueClass('keypointQueue', { connection: getConn() })
  }
  return keypointQ!
}

export function getFlashcardQueue (): AnyQueue<FlashcardJobData> {
  if (!flashcardQ) {
    const QueueClass = loadQueueClass()
    flashcardQ = new QueueClass('flashcardQueue', { connection: getConn() })
  }
  return flashcardQ!
}

const backoff = { type: 'exponential' as const, delay: 1000 }

export async function enqueueIngest (data: IngestJobData) {
  return await getIngestQueue().add('ingest', data, { attempts: 5, backoff })
}

export async function enqueueKeypoints (data: KeypointJobData) {
  return await getKeypointQueue().add('keypoints', data, { attempts: 5, backoff })
}

export async function enqueueFlashcards (data: FlashcardJobData) {
  return await getFlashcardQueue().add('flashcards', data, { attempts: 5, backoff })
}
