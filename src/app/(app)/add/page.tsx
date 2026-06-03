import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { AddFoodClient } from '@/components/food/add-food-client'
import type { MealType } from '@/types'

interface PageProps {
  searchParams: Promise<{ meal?: string }>
}

export default async function AddFoodPage({ searchParams }: PageProps) {
  const { meal } = await searchParams
  const session = await auth()
  const userId = session!.user!.id!

  const [foods, favoriteIds] = await Promise.all([
    prisma.food.findMany({ orderBy: { name: 'asc' } }),
    prisma.favoriteFood.findMany({
      where: { userId },
      select: { foodId: true },
    }).then(favs => favs.map(f => f.foodId)),
  ])

  const validMeal = (['breakfast', 'lunch', 'dinner', 'snacks'] as MealType[]).includes(meal as MealType)
    ? (meal as MealType)
    : 'lunch'

  return (
    <AddFoodClient
      foods={foods}
      favoriteIds={favoriteIds}
      initialMeal={validMeal}
    />
  )
}
