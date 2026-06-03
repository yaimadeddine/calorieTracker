'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BookOpen, Plus, TrendingUp, User } from 'lucide-react'

const tabs = [
  { href: '/dashboard', icon: Home, label: 'Home' },
  { href: '/diary', icon: BookOpen, label: 'Diary' },
  { href: '/add', icon: Plus, label: '' },
  { href: '/progress', icon: TrendingUp, label: 'Progress' },
  { href: '/profile', icon: User, label: 'Profile' },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t"
      style={{
        background: 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(18px) saturate(180%)',
        WebkitBackdropFilter: 'blur(18px) saturate(180%)',
        borderColor: 'var(--border)',
        paddingBottom: 'env(safe-area-inset-bottom, 16px)',
      }}
    >
      <div className="flex items-center justify-around px-4 pt-2 pb-2 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isAdd = tab.href === '/add'
          const isActive = pathname === tab.href

          if (isAdd) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="-mt-5 flex-shrink-0 w-14 h-14 rounded-[19px] flex items-center justify-center"
                style={{
                  background: 'var(--accent)',
                  boxShadow: '0 8px 22px rgba(16,185,129,0.4), 0 2px 6px rgba(16,185,129,0.2)',
                }}
              >
                <Plus size={28} strokeWidth={2.4} color="white" />
              </Link>
            )
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex-1 flex flex-col items-center gap-0.5 py-1"
              style={{ color: isActive ? 'var(--accent-text)' : 'var(--text-faint)' }}
            >
              <tab.icon
                size={23}
                strokeWidth={isActive ? 2.3 : 1.9}
                fill={isActive ? 'rgba(16,185,129,0.12)' : 'none'}
              />
              <span className="text-[10.5px]" style={{ fontWeight: isActive ? 700 : 600 }}>
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
