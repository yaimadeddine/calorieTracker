'use client'

import { useState, useMemo, useTransition } from 'react'
import { toast } from 'sonner'
import { addFoodEntry } from '@/actions/diary'
import { toggleFavorite } from '@/actions/food'
import { FoodAvatar } from '@/components/shared/food-avatar'
import { fmt } from '@/lib/utils'
import { Search, X, Star, Barcode, Camera, Plus, Minus } from 'lucide-react'
import type { MealType } from '@/types'

const MEALS: { id: MealType; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
]

interface Food {
  id: string
  name: string
  brand?: string | null
  category?: string | null
  servingSize: number
  servingUnit: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

interface AddFoodClientProps {
  foods: Food[]
  favoriteIds: string[]
  initialMeal: MealType
}

export function AddFoodClient({ foods, favoriteIds: initialFavIds, initialMeal }: AddFoodClientProps) {
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<'all' | 'favorites'>('all')
  const [meal, setMeal] = useState<MealType>(initialMeal)
  const [favIds, setFavIds] = useState(new Set(initialFavIds))
  const [selectedFood, setSelectedFood] = useState<Food | null>(null)
  const [qty, setQty] = useState(1)
  const [isPending, startTransition] = useTransition()

  const filtered = useMemo(() => {
    let base = foods
    if (tab === 'favorites') base = foods.filter(f => favIds.has(f.id))
    if (query.trim()) {
      const q = query.toLowerCase()
      base = foods.filter(f =>
        f.name.toLowerCase().includes(q) || f.brand?.toLowerCase().includes(q)
      )
    }
    return base
  }, [query, tab, favIds, foods])

  const handleToggleFav = (foodId: string) => {
    setFavIds(prev => {
      const next = new Set(prev)
      if (next.has(foodId)) next.delete(foodId)
      else next.add(foodId)
      return next
    })
    startTransition(async () => { await toggleFavorite(foodId) })
  }

  const handleAdd = (food: Food, quantity = 1) => {
    startTransition(async () => {
      await addFoodEntry({ foodId: food.id, mealType: meal, quantity })
      toast.success(`Added to ${meal}`, {
        description: `${food.name} · ${Math.round(food.calories * quantity)} cal · ${Math.round(food.protein * quantity)}g protein`,
      })
      setSelectedFood(null)
      setQty(1)
    })
  }

  if (selectedFood) {
    const m = {
      cal: selectedFood.calories * qty,
      p: selectedFood.protein * qty,
      c: selectedFood.carbs * qty,
      f: selectedFood.fat * qty,
    }
    return (
      <div className="max-w-lg mx-auto px-4 pt-12 pb-6">
        <button onClick={() => { setSelectedFood(null); setQty(1) }}
          className="flex items-center gap-2 text-sm font-semibold mb-6"
          style={{ color: 'var(--text-muted)' }}>
          <X size={18} /> Close
        </button>

        <div className="flex items-center gap-4 mb-6">
          <FoodAvatar name={selectedFood.name} category={selectedFood.category} size={52} />
          <div>
            <h2 className="text-lg font-bold">{selectedFood.name}</h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {selectedFood.brand} · {selectedFood.servingSize}g per {selectedFood.servingUnit}
            </p>
          </div>
        </div>

        {/* Servings stepper */}
        <div className="rounded-2xl p-4 mb-4 flex items-center justify-between"
          style={{ background: 'var(--surface-2)' }}>
          <div>
            <p className="text-[12.5px] font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>Servings</p>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-faint)' }}>
              {Math.round(selectedFood.servingSize * qty)}g · {selectedFood.servingUnit}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={() => setQty(q => Math.max(0.1, +(q - 0.5).toFixed(2)))}
              className="w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0"
              style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
              <Minus size={18} strokeWidth={2.4} />
            </button>
            <input
              type="number"
              inputMode="decimal"
              value={qty}
              min={0.1}
              step={0.5}
              onChange={e => {
                const v = parseFloat(e.target.value)
                if (!isNaN(v) && v > 0) setQty(+v.toFixed(2))
                else if (e.target.value === '') setQty(0.5)
              }}
              className="w-16 h-10 text-center text-lg font-bold rounded-xl border outline-none tabular-nums"
              style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--foreground)' }}
            />
            <button onClick={() => setQty(q => +(q + 0.5).toFixed(2))}
              className="w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0"
              style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
              <Plus size={18} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* Macro summary */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {[
            { label: 'Calories', value: Math.round(m.cal), color: '#10B981' },
            { label: 'Protein', value: Math.round(m.p) + 'g', color: '#6366F1' },
            { label: 'Carbs', value: Math.round(m.c) + 'g', color: '#F59E0B' },
            { label: 'Fat', value: Math.round(m.f) + 'g', color: '#F43F5E' },
          ].map(item => (
            <div key={item.label} className="rounded-xl p-3 text-center border"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
              <div className="w-2 h-2 rounded-full mx-auto mb-1.5" style={{ background: item.color }} />
              <p className="text-base font-bold tabular-nums">{item.value}</p>
              <p className="text-[10px] font-semibold mt-0.5" style={{ color: 'var(--text-muted)' }}>{item.label}</p>
            </div>
          ))}
        </div>

        {/* Meal selector */}
        <p className="text-[12.5px] font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>Meal</p>
        <div className="grid grid-cols-4 gap-2 mb-6">
          {MEALS.map(m => (
            <button key={m.id} onClick={() => setMeal(m.id)}
              className="h-9 rounded-xl text-sm font-semibold border transition-all"
              style={{
                background: meal === m.id ? 'var(--accent)' : 'var(--surface)',
                color: meal === m.id ? 'white' : 'var(--text-muted)',
                borderColor: meal === m.id ? 'transparent' : 'var(--border)',
              }}>
              {m.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => handleAdd(selectedFood, qty)}
          disabled={isPending}
          className="w-full h-14 rounded-[15px] font-semibold text-white text-base disabled:opacity-50"
          style={{ background: 'var(--accent)', boxShadow: '0 6px 18px rgba(16,185,129,0.35)' }}
        >
          Add {Math.round(m.cal)} cal
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto flex flex-col h-screen">
      <div className="px-4 pt-12 pb-3">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[25px] font-bold" style={{ letterSpacing: -0.5 }}>Add food</h1>
          <div className="flex gap-2">
            <button className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--text-muted)' }}>
              <Barcode size={18} strokeWidth={1.9} />
            </button>
            <button className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--text-muted)' }}>
              <Camera size={18} strokeWidth={1.9} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2.5 h-12 px-3.5 rounded-[15px] border mb-3"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          <Search size={19} color="var(--text-faint)" strokeWidth={2} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search foods, brands…"
            className="flex-1 text-[15.5px] font-medium outline-none bg-transparent"
            style={{ color: 'var(--foreground)' }}
          />
          {query && (
            <button onClick={() => setQuery('')} style={{ color: 'var(--text-faint)' }}>
              <X size={18} strokeWidth={2.2} />
            </button>
          )}
        </div>

        {/* Add to meal */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[12.5px] font-semibold flex-shrink-0" style={{ color: 'var(--text-muted)' }}>Add to</span>
          <div className="flex gap-1.5 overflow-x-auto">
            {MEALS.map(m => (
              <button key={m.id} onClick={() => setMeal(m.id)}
                className="flex-shrink-0 h-8 px-3.5 rounded-[11px] text-sm font-semibold border transition-all"
                style={{
                  background: meal === m.id ? 'var(--accent)' : 'var(--surface)',
                  color: meal === m.id ? 'white' : 'var(--text-muted)',
                  borderColor: meal === m.id ? 'transparent' : 'var(--border)',
                  boxShadow: meal === m.id ? 'none' : 'var(--shadow-sm)',
                }}>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
          {(['all', 'favorites'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="flex-1 h-8 rounded-[9px] text-sm font-semibold capitalize transition-all"
              style={{
                background: tab === t ? 'var(--surface)' : 'transparent',
                color: tab === t ? 'var(--foreground)' : 'var(--text-muted)',
                boxShadow: tab === t ? 'var(--shadow-sm)' : 'none',
              }}>
              {t === 'all' ? 'All' : 'Favorites'}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {filtered.length === 0 ? (
          <div className="text-center py-12" style={{ color: 'var(--text-faint)' }}>
            <Search size={30} strokeWidth={1.6} className="mx-auto mb-2.5" />
            <p className="text-sm font-semibold">No foods found</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {filtered.map(food => (
              <FoodRow
                key={food.id}
                food={food}
                isFav={favIds.has(food.id)}
                onToggleFav={() => handleToggleFav(food.id)}
                onSelect={() => { setSelectedFood(food); setQty(1) }}
                onQuickAdd={() => handleAdd(food, 1)}
                isPending={isPending}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function FoodRow({
  food, isFav, onToggleFav, onSelect, onQuickAdd, isPending,
}: {
  food: Food
  isFav: boolean
  onToggleFav: () => void
  onSelect: () => void
  onQuickAdd: () => void
  isPending: boolean
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl border"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
      <button onClick={onSelect} className="flex items-center gap-3 flex-1 text-left min-w-0">
        <FoodAvatar name={food.name} category={food.category} size={44} />
        <div className="flex-1 min-w-0">
          <p className="text-[14.5px] font-semibold truncate">{food.name}</p>
          <div className="flex items-center gap-2.5 mt-1">
            <span className="text-[13px] font-bold tabular-nums">{food.calories} cal</span>
            {[
              { color: '#6366F1', v: food.protein },
              { color: '#F59E0B', v: food.carbs },
              { color: '#F43F5E', v: food.fat },
            ].map((m, i) => (
              <span key={i} className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }} />
                <span className="text-[11.5px] font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>{m.v}g</span>
              </span>
            ))}
          </div>
        </div>
      </button>
      <button onClick={onToggleFav}
        className="w-8 h-8 rounded-[10px] flex items-center justify-center flex-shrink-0"
        style={{ color: isFav ? '#F59E0B' : 'var(--text-faint)' }}>
        <Star size={17} fill={isFav ? '#F59E0B' : 'none'} strokeWidth={2} />
      </button>
      <button onClick={onQuickAdd} disabled={isPending}
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: 'var(--accent)', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}>
        <Plus size={20} strokeWidth={2.5} color="white" />
      </button>
    </div>
  )
}
