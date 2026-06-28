import type { AIService } from './types'
import { ClaudeAIService } from './claude'
import { OpenAICompatibleService } from './openai'
import { MockAIService } from './mock'
import type { AIProvider } from '@/types/settings'
import { AI_DEFAULT_MODELS } from '@/types/settings'

export function createAIService(
  provider: AIProvider,
  apiKey: string,
  model?: string
): AIService {
  switch (provider) {
    case 'claude':
      return new ClaudeAIService(apiKey, model ?? AI_DEFAULT_MODELS.claude)
    case 'openai':
      return new OpenAICompatibleService(
        apiKey,
        model ?? AI_DEFAULT_MODELS.openai,
        'https://api.openai.com/v1'
      )
    case 'deepseek':
      return new OpenAICompatibleService(
        apiKey,
        model ?? AI_DEFAULT_MODELS.deepseek,
        'https://api.deepseek.com/v1'
      )
    case 'mock':
    default:
      return new MockAIService()
  }
}
