import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { ProfileClient } from '@/components/profile/profile-client'

export default async function ProfilePage() {
  const session = await auth()
  const userId = session!.user!.id!

  const [user, profile, reminders] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true, createdAt: true } }),
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.reminder.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
  ])

  return (
    <ProfileClient
      user={user!}
      profile={profile}
      reminders={reminders}
    />
  )
}
