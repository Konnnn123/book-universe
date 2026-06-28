import { BookOpen } from 'lucide-react'
import { APP_NAME } from '@/lib/constants'

export function LoadingScreen() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center space-y-5">
        {/* Icon + subtle pulse */}
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-accent/10 rounded-full animate-ping scale-75" style={{ animationDuration: '2s' }} />
          <BookOpen
            size={40}
            className="text-accent relative z-10"
            strokeWidth={1.5}
          />
        </div>

        {/* Brand */}
        <div>
          <h1 className="text-[20px] font-bold text-text-primary tracking-tight">
            {APP_NAME}
          </h1>
          <p className="text-[14px] text-text-tertiary mt-1.5">
            正在准备你的书库…
          </p>
        </div>

        {/* Subtle progress bar */}
        <div className="w-40 h-1 bg-bg-secondary rounded-full mx-auto overflow-hidden">
          <div
            className="h-full bg-accent rounded-full animate-pulse"
            style={{ width: '60%', animationDuration: '1.5s' }}
          />
        </div>
      </div>
    </div>
  )
}
