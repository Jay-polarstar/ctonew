const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'

export interface Document {
  id: string
  filename: string
  type: string
  status: string
  uploadedAt: string
  processedAt?: string
}

export interface Topic {
  id: string
  name: string
}

export interface KeyPoint {
  id: string
  content: string
  importance: number
  topics: string[]
}

export interface Flashcard {
  id: string
  front: string
  back: string
  style: string
  topics?: string[]
  nextReview?: string
  repetition?: number
}

export interface WeakTopic {
  name: string
  totalReviews: number
  accuracy: number
  lapses: number
}

export interface ProgressSummary {
  dueCount: number
  lastSevenDays: Array<{ date: string, count: number }>
  topics: Array<{ name: string, due: number, accuracy: number }>
}

async function fetchAPI (
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<any> {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const headers = new Headers(options.headers ?? {})

  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const init: RequestInit = {
    ...options,
    headers
  }

  if (!isFormData && init.body != null && typeof init.body !== 'string') {
    init.body = JSON.stringify(init.body)
  }

  const response = await fetch(`${API_URL}${path}`, init)

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(error.error ?? `HTTP ${response.status}`)
  }

  return await response.json()
}

export async function uploadDocument (
  file: File,
  topics: string[],
  token: string
): Promise<Document> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('topics', JSON.stringify(topics))

  const response = await fetch(`${API_URL}/admin/import/document`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Upload failed' }))
    throw new Error(error.error ?? `HTTP ${response.status}`)
  }

  return await response.json()
}

export async function generateKeypoints (
  documentId: string,
  topics: string[],
  maxPerTopic: number,
  token: string
): Promise<{ keyPoints: KeyPoint[] }> {
  return await fetchAPI('/admin/generate/keypoints', {
    method: 'POST',
    body: { documentId, topics, maxPerTopic }
  }, token)
}

export async function generateFlashcards (
  documentId: string,
  topics: string[],
  style: 'qna' | 'cloze',
  token: string
): Promise<{ flashcards: Flashcard[] }> {
  return await fetchAPI('/admin/generate/flashcards', {
    method: 'POST',
    body: { documentId, topics, style }
  }, token)
}

export async function listDocuments (token: string): Promise<{ documents: Document[] }> {
  return await fetchAPI('/admin/documents', {}, token)
}

export async function listTopics (token: string): Promise<{ topics: Topic[] }> {
  return await fetchAPI('/admin/topics', {}, token)
}

export async function getDueFlashcards (
  topic?: string,
  limit: number = 20
): Promise<{ flashcards: Flashcard[] }> {
  const query = new URLSearchParams()
  if (topic) query.set('topic', topic)
  query.set('limit', limit.toString())

  return await fetchAPI(`/study/due?${query.toString()}`)
}

export async function reviewFlashcard (
  flashcardId: string,
  grade: number
): Promise<{ nextReview: string }> {
  return await fetchAPI('/study/review', {
    method: 'POST',
    body: { flashcardId, grade }
  })
}

export async function getWeakTopics (): Promise<{ weakTopics: WeakTopic[] }> {
  return await fetchAPI('/progress/weak-topics')
}

export async function getProgressSummary (): Promise<ProgressSummary> {
  return await fetchAPI('/progress/summary')
}
