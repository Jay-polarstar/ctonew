import { describe, it, expect } from 'vitest'
import { createLLMProvider } from '../src/llm'

const provider = createLLMProvider({
  provider: 'openai',
  apiKey: '',
  model: 'test-model'
})

describe('OpenAI provider fallback', () => {
  it('creates keypoints without API key', async () => {
    const summaries = await provider.summarizeChunks([
      'First chunk has important details about biology.',
      'Second chunk mentions chemistry reactions.'
    ])

    expect(summaries.length).toBeGreaterThan(0)
    expect(summaries[0].content.length).toBeGreaterThan(0)
  })

  it('creates flashcards without API key', async () => {
    const cards = await provider.generateFlashcardsFromKeypoints([
      'Key point 1 about physics',
      'Key point 2 about math'
    ], 'qna')

    expect(cards.length).toBeGreaterThan(0)
    expect(cards[0].front).toContain('Explain')
  })
})
