export type AIProvider = 'claude' | 'openai' | 'deepseek' | 'mock'

export const AI_PROVIDERS: AIProvider[] = ['claude', 'openai', 'deepseek', 'mock']

export const AI_PROVIDER_LABELS: Record<AIProvider, string> = {
  claude: 'Claude (Anthropic)',
  openai: 'OpenAI',
  deepseek: 'DeepSeek',
  mock: 'Mock (Development)',
}

export const AI_DEFAULT_MODELS: Record<AIProvider, string> = {
  claude: 'claude-sonnet-4-20250514',
  openai: 'gpt-4o',
  deepseek: 'deepseek-chat',
  mock: '',
}

export interface AppSettings {
  aiProvider: AIProvider
  aiApiKey: string
  aiModel: string
  coverServiceEnabled: boolean
  language: string
}

export const DEFAULT_SETTINGS: AppSettings = {
  aiProvider: 'mock',
  aiApiKey: '',
  aiModel: 'claude-sonnet-4-20250514',
  coverServiceEnabled: true,
  language: 'zh',
}
