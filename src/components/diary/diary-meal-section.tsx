'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { deleteFoodEntry, updateFoodEntry } from '@/actions/diary'
import { FoodAvatar } from '@/components/shared/food-avatar'
import { fmt } from '@/lib/utils'
import { Plus, Trash2, Edit2, X, Check } from 'lucide-react'
import type { MealType } from '@/types'

interface FoodEntry {
  id: string
  quantity: number
  food: {
    id: string
    name: string
    brand?: string | null
    category?: string | null
    servingUnit: string
    calories: number
    protein: number
    carbs: number
    fat: number
  }
}

interface Meal {
  id: MealType
  label: string
}

export function DiaryMealSection({ meal, entries }: { meal: Meal; entries: FoodEntry[] }) {
  const mealCal = entries.reduce((a, e) => a + e.food.calories * e.quantity, 0)

  return (
    <div className="rounded-2xl border overflow-hidden" style={{
      background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)',
    }}>
      <div className="flex items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="text-base font-bold">{meal.label}</span>
          {mealCal > 0 && (
            <span className="text-[12.5px] font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {fmt(mealCal)} cal
            </span>
          )}
        </div>
        <Link href={`/add?meal=${meal.id}`}>
          <div className="w-7 h-7 rounded-[9px] flex items-center justify-center border cursor-pointer"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-2)', color: 'var(--accent-text)' }}>
            <Plus size={16} strokeWidth={2.4} />
          </div>
        </Link>
      </div>

      {entries.length === 0 ? (
        <Link href={`/add?meal=${meal.id}`}>
          <div className="px-4 pb-4">
            <div className="border-2 border-dashed rounded-2xl p-3 flex items-center gap-2 cursor-pointer"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-faint)' }}>
              <Plus size={15} strokeWidth={2} />
              <span className="text-sm font-semibold">Add {meal.label.toLowerCase()}</span>
            </div>
          </div>
        </Link>
      ) : (
        <div>
          {entries.map(entry => (
            <DiaryEntryRow key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  )
}

function DiaryEntryRow({ entry }: { entry: FoodEntry }) {
  const [editing, setEditing] = useState(false)
  const [qty, setQty] = useState(entry.quantity)
  const [isPending, startTransition] = useTransition()

  const cal = entry.food.calories * entry.quantity
  const protein = entry.food.protein * entry.quantity

  const handleDelete = () => {
    startTransition(async () => {
      await deleteFoodEntry(entry.id)
      toast.success(`Removed ${entry.food.name}`)
    })
  }

  const handleSave = () => {
    startTransition(async () => {
      await updateFoodEntry({ entryId: entry.id, mealType: 'breakfast', quantity: qty })
      setEditing(false)
      toast.success('Updated')
    })
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 border-t" style={{ borderColor: 'var(--border)' }}>
      <FoodAvatar name={entry.food.name} category={entry.food.category} size={40} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">{entry.food.name}</p>
        {editing ? (
          <div className="flex items-center gap-2 mt-1">
            <input
              type="number"
              value={qty}
              onChange={e => setQty(parseFloat(e.target.value) || 1)}
              min={0.5}
              step={0.5}
              className="w-16 h-7 px-2 text-xs rounded-lg border"
              style={{ background: 'var(--surface-2)', borderColor: 'var(--border-strong)', color: 'var(--foreground)' }}
            />
            <span className="text-xs" style={{ color: 'var(--text-faint)' }}>{entry.food.servingUnit}</span>
          </div>
        ) : (
          <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {entry.quantity} {entry.food.servingUnit} · {Math.round(protein)}g protein
          </p>
        )}
      </div>
      <div className="text-right flex-shrink-0">
        {editing ? (
          <div className="flex gap-1">
            <button onClick={handleSave} disabled={isPending}
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--accent)', color: 'white' }}>
              <Check size={14} strokeWidth={2.5} />
            </button>
            <button onClick={() => { setEditing(false); setQty(entry.quantity) }}
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
              <X size={14} strokeWidth={2.2} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <p className="text-[15px] font-bold tabular-nums">{fmt(cal)}</p>
            <p className="text-[11px] font-semibold" style={{ color: 'var(--text-faint)' }}>cal</p>
            <button onClick={() => setEditing(true)}
              className="ml-1 w-6 h-6 rounded-md flex items-center justify-center"
              style={{ color: 'var(--text-faint)' }}>
              <Edit2 size={12} strokeWidth={2} />
            </button>
            <button onClick={handleDelete} disabled={isPending}
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ color: '#F43F5E' }}>
              <Trash2 size={12} strokeWidth={2} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
