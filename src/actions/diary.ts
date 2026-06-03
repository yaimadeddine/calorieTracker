'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { getTodayDate } from '@/lib/utils'
import type { MealType } from '@/types'

export async function addFoodEntry(data: {
  foodId: string
  mealType: MealType
  quantity: number
  date?: Date
}) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  const date = data.date ?? getTodayDate()

  await prisma.foodEntry.create({
    data: {
      userId: session.user.id,
      foodId: data.foodId,
      mealType: data.mealType,
      quantity: data.quantity,
      date,
    },
  })

  revalidatePath('/diary')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateFoodEntry(data: {
  entryId: string
  mealType: MealType
  quantity: number
}) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  const entry = await prisma.foodEntry.findFirst({
    where: { id: data.entryId, userId: session.user.id },
  })
  if (!entry) return { error: 'Not found' }

  await prisma.foodEntry.update({
    where: { id: data.entryId },
    data: { mealType: data.mealType, quantity: data.quantity },
  })

  revalidatePath('/diary')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteFoodEntry(entryId: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  await prisma.foodEntry.deleteMany({
    where: { id: entryId, userId: session.user.id },
  })

  revalidatePath('/diary')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function getDiaryEntries(date?: Date) {
  const session = await auth()
  if (!session?.user?.id) return []

  const targetDate = date ?? getTodayDate()

  const entries = await prisma.foodEntry.findMany({
    where: {
      userId: session.user.id,
      date: targetDate,
    },
    include: { food: true },
    orderBy: { createdAt: 'asc' },
  })

  return entries
}
