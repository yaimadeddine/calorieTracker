'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { addFoodEntry } from '@/actions/diary'
import { FoodAvatar } from '@/components/shared/food-avatar'
import { Plus } from 'lucide-react'

interface Food {
  id: string
  name: string
  brand?: string | null
  category?: string | null
  calories: number
  protein: number
}

export function QuickAddButton({ food }: { food: Food }) {
  const [isPending, startTransition] = useTransition()

  const handleAdd = () => {
    startTransition(async () => {
      await addFoodEntry({ foodId: food.id, mealType: 'snacks', quantity: 1 })
      toast.success(`Added ${food.name}`, { description: `${Math.round(food.calories)} cal · ${Math.round(food.protein)}g protein` })
    })
  }

  return (
    <button
      onClick={handleAdd}
      disabled={isPending}
      className="flex-shrink-0 w-[124px] text-left rounded-2xl p-3 border transition-opacity disabled:opacity-50"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}
    >
      <div className="flex justify-between items-start">
        <FoodAvatar name={food.name} category={food.category} size={34} />
        <div className="w-6 h-6 rounded-lg flex items-center justify-center"
          style={{ background: 'var(--accent)' }}>
          <Plus size={15} strokeWidth={2.6} color="white" />
        </div>
      </div>
      <p className="text-[13px] font-semibold mt-2.5 truncate">{food.name}</p>
      <p className="text-[11.5px] font-semibold mt-0.5" style={{ color: 'var(--text-muted)' }}>
        {Math.round(food.calories)} cal · {Math.round(food.protein)}g P
      </p>
    </button>
  )
}
