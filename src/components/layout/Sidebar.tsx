import { useState, useEffect } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import {
  Home,
  BookOpen,
  Bookmark,
  CheckCircle,
  Library,
  Search,
  BarChart2,
  Settings,
  Plus,
  Sparkles,
} from 'lucide-react'
import { bookRepository } from '@/db/repository'
import { useAppState } from '@/store/AppContext'

export function Sidebar() {
  const location = useLocation()
  const { refreshKey } = useAppState()
  const [counts, setCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    async function loadCounts() {
      const [reading, wishlist, finished] = await Promise.all([
        bookRepository.countByStatus('reading'),
        bookRepository.countByStatus('wishlist'),
        bookRepository.countByStatus('finished'),
      ])
      setCounts({ reading, wishlist, finished })
    }
    loadCounts()
  }, [location.pathname, refreshKey])

  const mainNav = [
    { name: '首页', path: '/', icon: Home, count: null as number | null },
    { name: '正在阅读', path: '/reading', icon: BookOpen, count: counts.reading ?? null },
    { name: '想看', path: '/wishlist', icon: Bookmark, count: counts.wishlist ?? null },
    { name: '已完成', path: '/finished', icon: CheckCircle, count: counts.finished ?? null },
    { name: '全部书籍', path: '/all', icon: Library, count: null as number | null },
  ]

  const bottomNav = [
    { name: '搜索', path: '/search', icon: Search },
    { name: '统计', path: '/dashboard', icon: BarChart2 },
    { name: '设置', path: '/settings', icon: Settings },
  ]

  return (
    <aside style={S.aside}>
      <div style={S.logoRow}>
        <Sparkles size={22} color="#111827" />
        <Link to="/" style={{ textDecoration: 'none' }}>
          <h1 style={S.logoText}>Universe</h1>
        </Link>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        {mainNav.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === '/'}>
            {({ isActive }) => (
              <div
                style={S.nav(isActive)}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'rgba(229,231,235,0.5)'
                    e.currentTarget.style.color = '#111827'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.color = '#6B7280'
                  }
                }}
              >
                <div style={S.navInner}>
                  <item.icon size={20} strokeWidth={2} />
                  <span>{item.name}</span>
                </div>
                {item.count !== null && (
                  <span style={S.count(isActive)}>{item.count}</span>
                )}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 'auto', marginBottom: 16 }}>
        {bottomNav.map((item) => (
          <NavLink key={item.path} to={item.path}>
            {({ isActive }) => (
              <div
                style={S.nav(isActive)}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'rgba(229,231,235,0.5)'
                    e.currentTarget.style.color = '#111827'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.color = '#6B7280'
                  }
                }}
              >
                <div style={S.navInner}>
                  <item.icon size={20} strokeWidth={2} />
                  <span>{item.name}</span>
                </div>
              </div>
            )}
          </NavLink>
        ))}
      </div>

      <div style={{ paddingTop: 8 }}>
        <Link
          to="/add"
          style={S.btn}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'
            e.currentTarget.style.borderColor = '#D1D5DB'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)'
            e.currentTarget.style.borderColor = '#E5E7EB'
          }}
        >
          <Plus size={20} strokeWidth={2.5} />
          添加书籍
        </Link>
      </div>
    </aside>
  )
}

const S = {
  aside: {
    width: 260,
    display: 'flex',
    flexDirection: 'column' as const,
    height: '100%',
    backgroundColor: '#F3F4F6',
    paddingTop: 32,
    paddingBottom: 24,
    paddingLeft: 20,
    paddingRight: 20,
    flexShrink: 0,
    borderRight: '1px solid rgba(229,231,235,0.5)',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 8,
    paddingRight: 8,
    marginBottom: 40,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 700,
    letterSpacing: '-0.3px',
    color: '#111827',
  },
  nav: (isActive: boolean) =>
    ({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingLeft: 16,
      paddingRight: 16,
      paddingTop: 12,
      paddingBottom: 12,
      borderRadius: 16,
      fontSize: 15,
      fontWeight: 500,
      color: isActive ? '#FFFFFF' : '#6B7280',
      backgroundColor: isActive ? '#111827' : 'transparent',
      boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.12)' : 'none',
      textDecoration: 'none',
      transition: 'all 0.2s',
    } as React.CSSProperties),
  navInner: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  count: (isActive: boolean) =>
    ({
      fontSize: 13,
      fontWeight: 600,
      opacity: isActive ? 0.9 : 0.4,
    } as React.CSSProperties),
  btn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    paddingTop: 14,
    paddingBottom: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E7EB',
    color: '#111827',
    fontSize: 15,
    fontWeight: 600,
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    textDecoration: 'none',
  },
}
