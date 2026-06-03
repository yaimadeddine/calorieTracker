import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getTodayDate, formatDate, fmt } from '@/lib/utils'
import { Ring } from '@/components/shared/ring'
import { MacroBar } from '@/components/shared/macro-bar'
import { FoodAvatar } from '@/components/shared/food-avatar'
import { WeightChartWrapper } from '@/components/dashboard/weight-chart-wrapper'
import { QuickAddButton } from '@/components/dashboard/quick-add-button'
import Link from 'next/link'
import { Zap, Flame, BarChart3, Scale } from 'lucide-react'

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id!

  const today = getTodayDate()

  const [entries, profile, weightEntries, recentEntries] = await Promise.all([
    prisma.foodEntry.findMany({
      where: { userId, date: today },
      include: { food: true },
    }),
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.weightEntry.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 30,
    }),
    prisma.foodEntry.findMany({
      where: { userId },
      include: { food: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ])

  const goals = {
    cal: profile?.targetCalories ?? 2000,
    p: profile?.targetProtein ?? 150,
    c: profile?.targetCarbs ?? 200,
    f: profile?.targetFat ?? 65,
  }

  const totals = entries.reduce(
    (acc, e) => ({
      cal: acc.cal + e.food.calories * e.quantity,
      p: acc.p + e.food.protein * e.quantity,
      c: acc.c + e.food.carbs * e.quantity,
      f: acc.f + e.food.fat * e.quantity,
    }),
    { cal: 0, p: 0, c: 0, f: 0 }
  )

  const remaining = Math.max(0, goals.cal - totals.cal)
  const over = totals.cal > goals.cal

  const seenFoodIds = new Set<string>()
  const recentFoods: typeof recentEntries[0]['food'][] = []
  for (const e of recentEntries) {
    if (!seenFoodIds.has(e.foodId) && recentFoods.length < 6) {
      seenFoodIds.add(e.foodId)
      recentFoods.push(e.food)
    }
  }

  const sortedWeight = [...weightEntries].sort((a, b) => a.date.getTime() - b.date.getTime())
  const currentWeight = sortedWeight.at(-1)?.weight
  const firstWeight = sortedWeight[0]?.weight
  const weightDelta = currentWeight && firstWeight ? (currentWeight - firstWeight).toFixed(1) : null

  const dateLabel = formatDate(today)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = session!.user!.name?.split(' ')[0] ?? 'there'

  return (
    <div className="max-w-lg mx-auto px-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-12 pb-4">
        <div>
          <p className="text-[13px] font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>{dateLabel}</p>
          <h1 className="text-[27px] font-bold leading-tight" style={{ letterSpacing: -0.6 }}>
            {greeting}, {firstName}
          </h1>
        </div>
        <div className="flex items-center gap-1.5 h-9 px-3 rounded-xl"
          style={{ background: 'rgba(245,158,11,0.15)', color: '#F59E0B' }}>
          <Flame size={17} fill="rgba(245,158,11,0.3)" strokeWidth={1.8} />
          <span className="font-bold text-sm">0</span>
        </div>
      </div>

      <div className="flex flex-col gap-4 pb-6">
        {/* Hero card */}
        <div className="rounded-2xl p-4 border" style={{
          background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)',
        }}>
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-4 w-20">
              <div>
                <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>Eaten</p>
                <p className="text-[19px] font-bold tabular-nums" style={{ letterSpacing: -0.3 }}>{fmt(totals.cal)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>Burned</p>
                <p className="text-[19px] font-bold tabular-nums" style={{ letterSpacing: -0.3 }}>420</p>
              </div>
            </div>

            <Ring value={totals.cal} max={goals.cal} size={150} stroke={14}
              color="#10B981" colorHi="#34D399" track="rgba(15,23,42,0.07)">
              <p className="text-[38px] font-bold tabular-nums leading-none" style={{ letterSpacing: -1.5 }}>
                {fmt(over ? totals.cal - goals.cal : remaining)}
              </p>
              <p className="text-[12.5px] font-semibold mt-0.5" style={{ color: over ? '#EF4444' : 'var(--text-muted)' }}>
                {over ? 'over' : 'remaining'}
              </p>
            </Ring>

            <div className="flex flex-col gap-4 w-20 items-end text-right">
              <div>
                <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>Goal</p>
                <p className="text-[19px] font-bold tabular-nums" style={{ letterSpacing: -0.3 }}>{fmt(goals.cal)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>Pace</p>
                <p className="text-[19px] font-bold" style={{ color: 'var(--accent-text)' }}>On track</p>
              </div>
            </div>
          </div>

          <div className="h-px my-4" style={{ background: 'var(--border)' }} />

          <div className="flex gap-4">
            <MacroBar label="Protein" value={totals.p} goal={goals.p} color="#6366F1" />
            <MacroBar label="Carbs" value={totals.c} goal={goals.c} color="#F59E0B" />
            <MacroBar label="Fat" value={totals.f} goal={goals.f} color="#F43F5E" />
          </div>
        </div>

        {/* Streak + weekly avg */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl p-4 border" style={{
            background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)',
          }}>
            <div className="flex items-center gap-1.5 mb-3">
              <Flame size={16} color="#F59E0B" strokeWidth={2} />
              <span className="text-[12.5px] font-semibold" style={{ color: 'var(--text-muted)' }}>Streak</span>
            </div>
            <p className="text-[26px] font-bold" style={{ letterSpacing: -0.5 }}>
              0 <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>days</span>
            </p>
          </div>

          <div className="rounded-2xl p-4 border" style={{
            background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)',
          }}>
            <div className="flex items-center gap-1.5 mb-3">
              <BarChart3 size={16} color="var(--accent-text)" strokeWidth={2} />
              <span className="text-[12.5px] font-semibold" style={{ color: 'var(--text-muted)' }}>Protein</span>
            </div>
            <p className="text-[26px] font-bold tabular-nums" style={{ letterSpacing: -0.5 }}>
              {fmt(totals.p)}g
            </p>
          </div>
        </div>

        {/* Weight trend */}
        {sortedWeight.length > 0 && (
          <Link href="/progress">
            <div className="rounded-2xl p-4 border cursor-pointer hover:opacity-90 transition-opacity" style={{
              background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)',
            }}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <Scale size={16} color="var(--text-muted)" strokeWidth={1.9} />
                  <span className="text-[13.5px] font-semibold">Weight trend</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[18px] font-bold tabular-nums">{currentWeight} kg</span>
                  {weightDelta && (
                    <span className="text-[12.5px] font-bold" style={{ color: parseFloat(weightDelta) < 0 ? '#10B981' : '#F43F5E' }}>
                      {parseFloat(weightDelta) > 0 ? '+' : ''}{weightDelta} kg
                    </span>
                  )}
                </div>
              </div>
              <WeightChartWrapper data={sortedWeight} />
            </div>
          </Link>
        )}

        {/* Quick add */}
        {recentFoods.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-base font-bold">Quick add</span>
              <Link href="/add" className="text-sm font-semibold" style={{ color: 'var(--accent-text)' }}>
                Search →
              </Link>
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-4 px-4">
              {recentFoods.map(food => (
                <QuickAddButton key={food.id} food={food} />
              ))}
            </div>
          </div>
        )}

        {recentFoods.length === 0 && (
          <div className="rounded-2xl p-6 border text-center" style={{
            background: 'var(--surface)', borderColor: 'var(--border)',
          }}>
            <Zap size={28} color="var(--text-faint)" strokeWidth={1.6} className="mx-auto mb-3" />
            <p className="font-semibold mb-1">No food logged yet</p>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Add your first meal to get started</p>
            <Link href="/add">
              <button className="h-10 px-5 rounded-xl text-sm font-semibold text-white"
                style={{ background: 'var(--accent)' }}>
                Log food
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
