'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { getTodayDate } from '@/lib/utils'

export async function addWeightEntry(data: { weight: number; notes?: string; date?: Date }) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  const date = data.date ?? getTodayDate()

  await prisma.weightEntry.create({
    data: {
      userId: session.user.id,
      weight: data.weight,
      date,
      notes: data.notes,
    },
  })

  revalidatePath('/progress')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function getWeightEntries(days = 30) {
  const session = await auth()
  if (!session?.user?.id) return []

  const since = new Date()
  since.setDate(since.getDate() - days)

  return prisma.weightEntry.findMany({
    where: {
      userId: session.user.id,
      date: { gte: since },
    },
    orderBy: { date: 'asc' },
  })
}
