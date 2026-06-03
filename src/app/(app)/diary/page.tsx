import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getTodayDate, formatDate, fmt } from '@/lib/utils'
import { MacroBar } from '@/components/shared/macro-bar'
import { DiaryMealSection } from '@/components/diary/diary-meal-section'
import type { MealType } from '@/types'

const MEALS: { id: MealType; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
]

export default async function DiaryPage() {
  const session = await auth()
  const userId = session!.user!.id!
  const today = getTodayDate()

  const [entries, profile] = await Promise.all([
    prisma.foodEntry.findMany({
      where: { userId, date: today },
      include: { food: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.userProfile.findUnique({ where: { userId } }),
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

  const pct = Math.min(1, totals.cal / goals.cal)
  const dateLabel = formatDate(today)

  return (
    <div className="max-w-lg mx-auto px-4">
      <div className="flex items-center justify-center pt-12 pb-4">
        <div className="text-center">
          <h1 className="text-lg font-bold">Today</h1>
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>{dateLabel}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 pb-6">
        {/* Summary */}
        <div className="rounded-2xl p-4 border" style={{
          background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)',
        }}>
          <div className="flex justify-between items-baseline mb-2.5">
            <div>
              <span className="text-[26px] font-bold tabular-nums" style={{ letterSpacing: -0.5 }}>{fmt(totals.cal)}</span>
              <span className="text-sm font-semibold ml-1" style={{ color: 'var(--text-muted)' }}>/ {fmt(goals.cal)} cal</span>
            </div>
            <span className="text-sm font-bold" style={{ color: 'var(--accent-text)' }}>{fmt(goals.cal - totals.cal)} left</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden mb-4" style={{ background: 'var(--border)' }}>
            <div className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct * 100}%`, background: 'linear-gradient(90deg, #34D399, #10B981)' }} />
          </div>
          <div className="flex gap-4">
            <MacroBar label="Protein" value={totals.p} goal={goals.p} color="#6366F1" />
            <MacroBar label="Carbs" value={totals.c} goal={goals.c} color="#F59E0B" />
            <MacroBar label="Fat" value={totals.f} goal={goals.f} color="#F43F5E" />
          </div>
        </div>

        {/* Meals */}
        {MEALS.map(meal => {
          const mealEntries = entries
            .filter(e => e.mealType === meal.id)
            .map(e => ({
              id: e.id,
              quantity: e.quantity,
              food: {
                id: e.food.id,
                name: e.food.name,
                brand: e.food.brand,
                category: e.food.category,
                servingUnit: e.food.servingUnit,
                calories: e.food.calories,
                protein: e.food.protein,
                carbs: e.food.carbs,
                fat: e.food.fat,
              },
            }))

          return (
            <DiaryMealSection
              key={meal.id}
              meal={meal}
              entries={mealEntries}
            />
          )
        })}
      </div>
    </div>
  )
}
