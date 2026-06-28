import { type ReactNode } from 'react'
import { Sidebar } from './Sidebar'

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full bg-bg-primary">
      <Sidebar />
      <main className="flex-1 overflow-y-auto" style={{ padding: 'var(--page-padding-y) var(--page-padding-x)' }}>
        {children}
      </main>
    </div>
  )
}
