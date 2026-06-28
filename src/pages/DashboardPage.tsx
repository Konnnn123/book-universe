import { BookOpen, Bookmark, CheckCircle, Library, Languages, Monitor } from 'lucide-react'
import { useStats } from '@/hooks/useStats'

export function DashboardPage() {
  const { stats, loading } = useStats()

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-[28px] font-bold tracking-tight text-gray-900 mb-8">统计</h1>
        <div className="grid grid-cols-2 gap-4 mb-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-[28px] font-bold tracking-tight text-gray-900 mb-8">
        统计
      </h1>

      {/* 核心指标卡片 */}
      <div className="grid grid-cols-2 gap-4 mb-10">
        <StatCard
          icon={<BookOpen size={24} strokeWidth={1.8} />}
          label="正在阅读"
          value={stats.reading}
          accent="bg-amber-50 text-amber-600"
        />
        <StatCard
          icon={<Bookmark size={24} strokeWidth={1.8} />}
          label="想看"
          value={stats.wishlist}
          accent="bg-blue-50 text-blue-600"
        />
        <StatCard
          icon={<CheckCircle size={24} strokeWidth={1.8} />}
          label="已完成"
          value={stats.finished}
          accent="bg-green-50 text-green-600"
        />
        <StatCard
          icon={<Library size={24} strokeWidth={1.8} />}
          label="总书籍"
          value={stats.total}
          accent="bg-gray-100 text-gray-700"
        />
        <StatCard
          icon={<Languages size={24} strokeWidth={1.8} />}
          label="阅读语言"
          value={stats.languages.length}
          accent="bg-gray-100 text-gray-700"
        />
      </div>

      {/* 语言分布 */}
      {stats.languages.length > 0 && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="text-[16px] font-semibold text-gray-900 mb-5">语言分布</h3>
          <div className="space-y-3">
            {stats.languages.map((lang) => {
              const total = stats.total || 1
              const pct = Math.round((lang.count / total) * 100)
              return (
                <div key={lang.language} className="flex items-center gap-4">
                  <span className="text-[14px] font-medium text-gray-600 w-10">
                    {lang.language.toUpperCase()}
                  </span>
                  <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gray-800 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[13px] font-medium text-gray-400 w-12 text-right tabular-nums">
                    {lang.count}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 媒介分布 */}
      {Object.keys(stats.mediums).length > 0 && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-[16px] font-semibold text-gray-900 mb-5">媒介分布</h3>
          <div className="space-y-3">
            {Object.entries(stats.mediums)
              .sort((a, b) => b[1] - a[1])
              .map(([medium, count]) => {
                const max = Math.max(...Object.values(stats.mediums), 1)
                const pct = Math.round((count / max) * 100)
                return (
                  <div key={medium} className="flex items-center gap-4">
                    <span className="text-[14px] font-medium text-gray-600 w-24">
                      {medium}
                    </span>
                    <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gray-800 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[13px] font-medium text-gray-400 w-10 text-right tabular-nums">
                      {count}
                    </span>
                  </div>
                )
              })}
          </div>
        </div>
      )}

      {/* 空状态 */}
      {stats.total === 0 && (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-5">
            <Monitor size={28} className="text-gray-400" strokeWidth={1.5} />
          </div>
          <p className="text-[16px] font-medium text-gray-500">还没有阅读数据</p>
          <p className="text-[14px] text-gray-400 mt-1">添加书籍后，统计数据会出现在这里</p>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode
  label: string
  value: number
  accent: string
}) {
  return (
    <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-6 flex items-start gap-5">
      <div className={`flex items-center justify-center w-12 h-12 rounded-2xl shrink-0 ${accent}`}>
        {icon}
      </div>
      <div>
        <p className="text-4xl font-bold tracking-tight text-gray-900 tabular-nums">
          {value}
        </p>
        <p className="text-[14px] font-medium text-gray-400 mt-1">{label}</p>
      </div>
    </div>
  )
}
