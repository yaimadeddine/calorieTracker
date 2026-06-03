import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { ProgressClient } from '@/components/progress/progress-client'

export default async function ProgressPage() {
  const session = await auth()
  const userId = session!.user!.id!

  const [weightEntries, profile, entries] = await Promise.all([
    prisma.weightEntry.findMany({
      where: { userId },
      orderBy: { date: 'asc' },
    }),
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.foodEntry.findMany({
      where: { userId },
      include: { food: true },
      orderBy: { date: 'desc' },
      take: 200,
    }),
  ])

  const startWeight = weightEntries[0]?.weight ?? null
  const goalWeight = null

  return (
    <ProgressClient
      weightEntries={weightEntries.map(e => ({ ...e, date: e.date.toISOString() }))}
      startWeight={startWeight}
      goalWeight={goalWeight}
      profile={profile}
    />
  )
}
