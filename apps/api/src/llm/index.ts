import type { LLMConfig, LLMProvider } from './types'
import { OpenAIProvider } from './openaiProvider'

export function createLLMProvider (config: LLMConfig): LLMProvider {
  if (config.provider === 'openai') {
    return new OpenAIProvider(config)
  }
  const exhaustiveCheck: never = config.provider
  throw new Error(`Unknown LLM provider: ${String(exhaustiveCheck)}`)
}

export type { LLMProvider, LLMConfig, KeyPointOutput, FlashcardOutput } from './types'
