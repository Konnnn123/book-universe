import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Download, Sparkles } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { AI_PROVIDERS, AI_PROVIDER_LABELS, AI_DEFAULT_MODELS } from '@/types/settings'
import type { AIProvider } from '@/types/settings'
import { createAIService } from '@/services/ai/factory'

export function SettingsPage() {
  const { settings, updateSettings } = useSettings()
  const navigate = useNavigate()
  const [testing, setTesting] = useState(false)

  const handleProviderChange = (provider: AIProvider) => {
    updateSettings({
      aiProvider: provider,
      aiModel: AI_DEFAULT_MODELS[provider],
    })
  }

  const handleApiKeyChange = (key: string) => {
    updateSettings({ aiApiKey: key })
  }

  const handleModelChange = (model: string) => {
    updateSettings({ aiModel: model })
  }

  const handleTestConnection = async () => {
    if (!settings.aiApiKey && settings.aiProvider !== 'mock') {
      toast.error('请先输入 API Key')
      return
    }

    setTesting(true)
    try {
      const service = createAIService(
        settings.aiProvider,
        settings.aiApiKey,
        settings.aiModel,
      )
      await service.searchBook('test')
      toast.success('AI 连接成功！')
    } catch (err) {
      toast.error(`连接失败：${err instanceof Error ? err.message : '未知错误'}`)
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-[28px] font-bold tracking-tight text-gray-900 mb-8">
        设置
      </h1>

      {/* AI 服务卡片 */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles size={18} className="text-gray-700" />
          <h3 className="text-[16px] font-semibold text-gray-900">AI 服务</h3>
        </div>

        {/* 提供商选择 */}
        <div className="mb-6">
          <label className="block text-[13px] font-medium text-gray-500 mb-3">
            选择 AI 提供商
          </label>
          <div className="flex flex-wrap gap-2">
            {AI_PROVIDERS.map((provider) => (
              <button
                key={provider}
                onClick={() => handleProviderChange(provider)}
                className={`px-4 py-2.5 rounded-full text-[13px] font-medium transition-all ${
                  settings.aiProvider === provider
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {AI_PROVIDER_LABELS[provider]}
              </button>
            ))}
          </div>
          <p className="text-[12px] text-gray-400 mt-2">
            {settings.aiProvider === 'deepseek' && 'DeepSeek API，兼容 OpenAI 格式，性价比高'}
            {settings.aiProvider === 'claude' && 'Anthropic Claude，书籍信息准确度最高'}
            {settings.aiProvider === 'openai' && 'OpenAI GPT-4o，需要 OpenAI API Key'}
            {settings.aiProvider === 'mock' && '本地模拟数据，无需联网，用于开发测试'}
          </p>
        </div>

        {/* API Key */}
        {settings.aiProvider !== 'mock' && (
          <div className="mb-6">
            <label className="block text-[13px] font-medium text-gray-500 mb-2">
              API Key
            </label>
            <input
              type="password"
              value={settings.aiApiKey}
              onChange={(e) => handleApiKeyChange(e.target.value)}
              placeholder={settings.aiProvider === 'deepseek' ? 'sk-...' : '输入 API Key...'}
              className="w-full px-5 py-3 rounded-full bg-gray-50 border border-gray-100 text-[14px] outline-none font-mono focus:bg-white focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
            />
            <p className="text-[12px] text-gray-400 mt-2">
              API Key 仅保存在本地浏览器中，不会上传到任何服务器
            </p>
          </div>
        )}

        {/* 模型 */}
        {settings.aiProvider !== 'mock' && (
          <div className="mb-6">
            <label className="block text-[13px] font-medium text-gray-500 mb-2">
              模型
            </label>
            <input
              type="text"
              value={settings.aiModel}
              onChange={(e) => handleModelChange(e.target.value)}
              placeholder="模型 ID"
              className="w-full px-5 py-3 rounded-full bg-gray-50 border border-gray-100 text-[14px] outline-none focus:bg-white focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
            />
            <p className="text-[12px] text-gray-400 mt-2">
              默认已填入推荐模型，你可以根据需要修改
            </p>
          </div>
        )}

        {/* 测试按钮 */}
        <button
          onClick={handleTestConnection}
          disabled={testing}
          className="px-5 py-2.5 rounded-full bg-gray-100 text-[13px] font-medium text-gray-600 hover:bg-gray-200 transition-all disabled:opacity-50"
        >
          {testing ? '测试中...' : '测试连接'}
        </button>
      </div>

      {/* 数据管理卡片 */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-[16px] font-semibold text-gray-900 mb-5">数据管理</h3>
        <button
          onClick={() => navigate('/import')}
          className="flex items-center gap-4 w-full p-4 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors text-left"
        >
          <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white shadow-sm border border-gray-100 text-gray-700 shrink-0">
            <Download size={20} strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] font-medium text-gray-900">导入数据</p>
            <p className="text-[13px] text-gray-400 mt-0.5">
              从 Kobo、Notion 或其他平台迁移阅读记录
            </p>
          </div>
        </button>
      </div>

      {/* 关于卡片 */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-[16px] font-semibold text-gray-900 mb-4">关于</h3>
        <p className="text-[14px] text-gray-500">Reading Universe v0.1.0</p>
        <p className="text-[13px] text-gray-400 mt-1">
          个人阅读记录工具 · 数据全部本地保存
        </p>
        <div className="mt-5 p-4 rounded-2xl bg-gray-50">
          <p className="text-[12px] text-gray-400 leading-relaxed">
            所有数据存储在浏览器的 IndexedDB 中。未来将支持通过 iCloud、OneDrive 或 Git 进行同步。
          </p>
        </div>
      </div>
    </div>
  )
}
