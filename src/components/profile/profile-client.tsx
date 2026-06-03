'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { OnboardingFlow } from './onboarding-flow'
import { RemindersPanel } from './reminders-panel'
import { Bell, ChevronRight, Edit2, LogOut, Moon, Target } from 'lucide-react'
import { fmt } from '@/lib/utils'

interface User {
  name: string | null
  email: string | null
  createdAt: Date
}

interface Profile {
  targetCalories?: number | null
  targetProtein?: number | null
  targetCarbs?: number | null
  targetFat?: number | null
  goal?: string | null
  age?: number | null
  gender?: string | null
  height?: number | null
  weight?: number | null
  activityLevel?: string | null
}

interface Reminder {
  id: string
  label: string
  time: string
  days: string[]
  enabled: boolean
}

export function ProfileClient({
  user,
  profile,
  reminders,
}: {
  user: User
  profile: Profile | null
  reminders: Reminder[]
}) {
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [showReminders, setShowReminders] = useState(false)
  const router = useRouter()

  const goals = {
    cal: profile?.targetCalories ?? 2000,
    p: profile?.targetProtein ?? 150,
    c: profile?.targetCarbs ?? 200,
    f: profile?.targetFat ?? 65,
  }

  const initial = user.name?.[0]?.toUpperCase() ?? '?'
  const memberSince = user.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  const goalLabel =
    profile?.goal === 'lose' ? 'Cutting'
    : profile?.goal === 'gain' ? 'Bulking'
    : profile?.goal === 'maintain' ? 'Maintaining'
    : 'No goal set'

  const activeReminders = reminders.filter(r => r.enabled).length

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push('/login')
  }

  return (
    <div className="max-w-lg mx-auto px-4">
      <div className="flex items-end justify-between pt-12 pb-4">
        <div>
          <p className="text-[13px] font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>You & your plan</p>
          <h1 className="text-[30px] font-bold" style={{ letterSpacing: -0.6 }}>Profile</h1>
        </div>
        <button
          onClick={() => setShowReminders(true)}
          className="w-9 h-9 rounded-xl border flex items-center justify-center relative"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--text-muted)' }}>
          <Bell size={18} strokeWidth={1.9} />
          {activeReminders > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
              style={{ background: 'var(--accent)' }}>
              {activeReminders}
            </span>
          )}
        </button>
      </div>

      <div className="flex flex-col gap-4 pb-6">
        {/* User card */}
        <div className="rounded-2xl p-4 border"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
          <div className="flex items-center gap-3.5">
            <div className="w-[60px] h-[60px] rounded-2xl flex-shrink-0 flex items-center justify-center font-bold text-[26px] text-white"
              style={{ background: 'linear-gradient(135deg, #34D399, #10B981)', boxShadow: '0 8px 20px rgba(16,185,129,0.35)' }}>
              {initial}
            </div>
            <div className="flex-1">
              <p className="text-xl font-bold" style={{ letterSpacing: -0.3 }}>{user.name ?? 'User'}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[11.5px] font-bold px-2 py-0.5 rounded-lg"
                  style={{ color: 'var(--accent-text)', background: 'var(--accent-soft)' }}>
                  {goalLabel}
                </span>
                <span className="text-[12.5px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                  Since {memberSince}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Daily targets */}
        <div className="rounded-2xl p-4 border"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-base font-bold">Daily targets</span>
            <button onClick={() => setShowOnboarding(true)}
              className="flex items-center gap-1.5 text-[13px] font-semibold"
              style={{ color: 'var(--accent-text)' }}>
              <Edit2 size={14} strokeWidth={2} /> Edit
            </button>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-[32px] font-bold tabular-nums" style={{ letterSpacing: -1 }}>{fmt(goals.cal)}</span>
            <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>cal / day</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'Protein', value: goals.p, color: '#6366F1' },
              { label: 'Carbs', value: goals.c, color: '#F59E0B' },
              { label: 'Fat', value: goals.f, color: '#F43F5E' },
            ].map(item => (
              <div key={item.label} className="rounded-xl p-3" style={{ background: 'var(--surface-2)' }}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                  <span className="text-[11.5px] font-semibold" style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                </div>
                <p className="text-lg font-bold tabular-nums">{item.value}g</p>
              </div>
            ))}
          </div>
        </div>

        {/* Settings list */}
        <div className="rounded-2xl border overflow-hidden"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>

          <button onClick={() => setShowOnboarding(true)}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 border-b text-left"
            style={{ borderColor: 'var(--border)' }}>
            <div className="w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
              <Target size={17} strokeWidth={1.9} />
            </div>
            <span className="flex-1 text-[14.5px] font-semibold">Goal & activity</span>
            <ChevronRight size={16} color="var(--text-faint)" strokeWidth={2} />
          </button>

          <button onClick={() => setShowReminders(true)}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 border-b text-left"
            style={{ borderColor: 'var(--border)' }}>
            <div className="w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
              <Bell size={17} strokeWidth={1.9} />
            </div>
            <span className="flex-1 text-[14.5px] font-semibold">Reminders</span>
            {activeReminders > 0 ? (
              <span className="text-[12.5px] font-semibold" style={{ color: 'var(--accent-text)' }}>
                {activeReminders} active
              </span>
            ) : (
              <span className="text-[12.5px] font-semibold" style={{ color: 'var(--text-faint)' }}>Off</span>
            )}
            <ChevronRight size={16} color="var(--text-faint)" strokeWidth={2} className="ml-1.5" />
          </button>

          <button onClick={() => {}}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 border-b text-left"
            style={{ borderColor: 'var(--border)' }}>
            <div className="w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
              <Moon size={17} strokeWidth={1.9} />
            </div>
            <span className="flex-1 text-[14.5px] font-semibold">Appearance</span>
            <ChevronRight size={16} color="var(--text-faint)" strokeWidth={2} />
          </button>

          <button onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left"
            style={{ color: '#EF4444' }}>
            <div className="w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444' }}>
              <LogOut size={17} strokeWidth={1.9} />
            </div>
            <span className="flex-1 text-[14.5px] font-semibold">Sign out</span>
          </button>
        </div>
      </div>

      {showOnboarding && (
        <OnboardingFlow
          onClose={() => setShowOnboarding(false)}
          onComplete={() => { setShowOnboarding(false); window.location.reload() }}
          initialData={profile ?? undefined}
        />
      )}

      {showReminders && (
        <RemindersPanel
          initial={reminders}
          onClose={() => setShowReminders(false)}
        />
      )}
    </div>
  )
}
