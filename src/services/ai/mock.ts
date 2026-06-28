import type { AIService, BookSearchResult, BookMetadata, SimilarBookResult } from './types'

const MOCK_RESULTS: Record<string, BookSearchResult[]> = {
  '三体': [
    {
      title: '三体',
      subtitle: null,
      author: '刘慈欣',
      publisher: '重庆出版社',
      publishDate: '2008-01',
      isbn: '978-7-5366-9293-0',
      coverUrl: null,
      language: 'zh',
      pages: 302,
      description: '文化大革命时期，天文学家叶文洁在军方绝密计划"红岸工程"中向宇宙发射信号，引发与三体文明的联系，人类社会由此面临前所未有的危机。',
      keywords: ['科幻', '外星文明', '物理学', '文革', '宇宙社会学'],
    },
    {
      title: '三体II：黑暗森林',
      subtitle: null,
      author: '刘慈欣',
      publisher: '重庆出版社',
      publishDate: '2008-05',
      isbn: '978-7-5366-9396-8',
      coverUrl: null,
      language: 'zh',
      pages: 400,
      description: '面壁计划启动，四位面壁者试图在智子的监视下为人类寻找对抗三体入侵的方法，罗辑发现了宇宙文明间的黑暗森林法则。',
      keywords: ['科幻', '宇宙社会学', '面壁者', '黑暗森林'],
    },
    {
      title: '三体III：死神永生',
      subtitle: null,
      author: '刘慈欣',
      publisher: '重庆出版社',
      publishDate: '2010-11',
      isbn: '978-7-5366-9210-6',
      coverUrl: null,
      language: 'zh',
      pages: 513,
      description: '程心接任执剑人后，三体危机进入新阶段，人类在宇宙的黑暗森林中面临终极命运的选择。',
      keywords: ['科幻', '维度打击', '归零者', '宇宙结局'],
    },
  ],
  '规训与惩罚': [
    {
      title: '规训与惩罚',
      subtitle: '监狱的诞生',
      author: '米歇尔·福柯',
      publisher: '生活·读书·新知三联书店',
      publishDate: '2019-09',
      isbn: '978-7-108-06557-1',
      coverUrl: null,
      language: 'zh',
      pages: 353,
      description: '福柯通过对惩罚方式从酷刑到监禁的历史考察，揭示了权力如何通过规训技术渗透现代社会。',
      keywords: ['福柯', '哲学', '权力', '监狱', '规训', '现代性', '空间'],
    },
  ],
  'sapiens': [
    {
      title: 'Sapiens: A Brief History of Humankind',
      subtitle: null,
      author: 'Yuval Noah Harari',
      publisher: 'Harper',
      publishDate: '2015-02',
      isbn: '978-0-06-231611-0',
      coverUrl: null,
      language: 'en',
      pages: 464,
      description: 'A sweeping history of humankind from the Stone Age to the present, exploring how Homo sapiens came to dominate the world.',
      keywords: ['history', 'anthropology', 'civilization', 'science', 'philosophy'],
    },
  ],
}

const DEFAULT_RESULTS: BookSearchResult[] = [
  {
    title: '搜索结果示例',
    subtitle: null,
    author: '示例作者',
    publisher: '示例出版社',
    publishDate: '2024',
    isbn: null,
    coverUrl: null,
    language: 'zh',
    pages: 300,
    description: '这是一本关于搜索结果的示例书籍，用于展示AI搜索功能。',
    keywords: ['示例', '测试'],
  },
]

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class MockAIService implements AIService {
  async searchBook(query: string): Promise<BookSearchResult[]> {
    await sleep(600) // Simulate network delay

    const lower = query.toLowerCase()
    for (const [key, results] of Object.entries(MOCK_RESULTS)) {
      if (lower.includes(key.toLowerCase())) {
        return results
      }
    }

    // Return default with the query as title
    return [
      {
        ...DEFAULT_RESULTS[0],
        title: query,
        description: `关于"${query}"的搜索结果（Mock）`,
        keywords: [query],
      },
    ]
  }

  async generateMetadata(book: {
    title: string
    author?: string
  }): Promise<BookMetadata> {
    await sleep(300)
    return {
      description: `这是一本关于${book.title}的书。`,
      keywords: ['未分类'],
    }
  }

  async generateSimilarBooks(
    _book: { title: string; author?: string },
    count = 3
  ): Promise<SimilarBookResult[]> {
    await sleep(400)
    return Array.from({ length: count }, (_, i) => ({
      title: `相似书籍 ${i + 1}`,
      author: '未知作者',
      reason: '基于主题相似性推荐',
    }))
  }

  isConfigured(): boolean {
    return true
  }
}
