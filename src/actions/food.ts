'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function searchFoods(query: string) {
  const session = await auth()
  if (!session?.user?.id) return []

  if (!query.trim()) {
    return prisma.food.findMany({ take: 30, orderBy: { name: 'asc' } })
  }

  return prisma.food.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { brand: { contains: query, mode: 'insensitive' } },
      ],
    },
    take: 30,
  })
}

export async function getAllFoods() {
  await auth()
  return prisma.food.findMany({ orderBy: { name: 'asc' } })
}

export async function toggleFavorite(foodId: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  const existing = await prisma.favoriteFood.findFirst({
    where: { userId: session.user.id, foodId },
  })

  if (existing) {
    await prisma.favoriteFood.delete({ where: { id: existing.id } })
    revalidatePath('/add')
    return { favorited: false }
  }

  await prisma.favoriteFood.create({
    data: { userId: session.user.id, foodId },
  })
  revalidatePath('/add')
  return { favorited: true }
}

export async function getFavoriteFoods() {
  const session = await auth()
  if (!session?.user?.id) return []

  const favs = await prisma.favoriteFood.findMany({
    where: { userId: session.user.id },
    include: { food: true },
  })

  return favs.map(f => f.food)
}

export async function getFavoriteIds() {
  const session = await auth()
  if (!session?.user?.id) return []

  const favs = await prisma.favoriteFood.findMany({
    where: { userId: session.user.id },
    select: { foodId: true },
  })

  return favs.map(f => f.foodId)
}
