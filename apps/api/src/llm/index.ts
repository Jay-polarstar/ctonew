import type { LLMConfig, LLMProvider } from './types'
import { OpenAIProvider } from './openaiProvider'

export function createLLMProvider (config: LLMConfig): LLMProvider {
  switch (config.provider) {
    case 'openai':
      return new OpenAIProvider(config)
    default:
      throw new Error(`Unknown LLM provider: ${config.provider}`)
  }
}

export type { LLMProvider, LLMConfig, KeyPointOutput, FlashcardOutput } from './types'
