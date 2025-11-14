export interface KeyPointOutput {
  content: string
  importance: number
  topics: string[]
}

export interface FlashcardOutput {
  front: string
  back: string
}

export interface LLMProvider {
  summarizeChunks: (
    chunks: string[],
    topics?: string[]
  ) => Promise<KeyPointOutput[]>

  generateFlashcardsFromKeypoints: (
    keypoints: string[],
    style: 'cloze' | 'qna'
  ) => Promise<FlashcardOutput[]>
}

export interface LLMConfig {
  provider: 'openai'
  apiKey: string
  model?: string
  temperature?: number
  maxRetries?: number
  maxTokens?: number
}
