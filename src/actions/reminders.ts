'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

const reminderSchema = z.object({
  label: z.string().min(1).max(60),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  days: z.array(z.enum(DAYS)).min(1),
})

export async function getReminders() {
  const session = await auth()
  if (!session?.user?.id) return []
  return prisma.reminder.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'asc' },
  })
}

export async function createReminder(data: { label: string; time: string; days: string[] }) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  const parsed = reminderSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid' }

  await prisma.reminder.create({
    data: { userId: session.user.id, ...parsed.data },
  })
  revalidatePath('/profile')
  return { success: true }
}

export async function toggleReminder(id: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  const reminder = await prisma.reminder.findFirst({
    where: { id, userId: session.user.id },
  })
  if (!reminder) return { error: 'Not found' }

  await prisma.reminder.update({
    where: { id },
    data: { enabled: !reminder.enabled },
  })
  revalidatePath('/profile')
  return { success: true }
}

export async function deleteReminder(id: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  await prisma.reminder.deleteMany({ where: { id, userId: session.user.id } })
  revalidatePath('/profile')
  return { success: true }
}

export async function updateReminder(id: string, data: { label: string; time: string; days: string[] }) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  const parsed = reminderSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid' }

  await prisma.reminder.updateMany({
    where: { id, userId: session.user.id },
    data: parsed.data,
  })
  revalidatePath('/profile')
  return { success: true }
}
