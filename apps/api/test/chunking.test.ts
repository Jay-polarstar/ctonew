import { describe, it, expect } from 'vitest'
import { chunkText } from '../src/services/chunking'

describe('chunkText', () => {
  it('splits long text into multiple chunks with overlap', () => {
    const text = Array.from({ length: 30 }).map((_, idx) => `Sentence ${idx + 1}.`).join(' ')
    const chunks = chunkText(text, 40, 10)

    expect(chunks.length).toBeGreaterThan(1)
    expect(chunks[0].content.length).toBeGreaterThan(0)
    expect(chunks[0].chunkIndex).toBe(0)
    expect(chunks[1].chunkIndex).toBe(1)
  })

  it('returns at least one chunk for short text', () => {
    const chunks = chunkText('Short text for testing.')
    expect(chunks.length).toBe(1)
    expect(chunks[0].content).toContain('Short text')
  })
})
