'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import {
  calculateBMR,
  calculateTDEE,
  calculateTargetCalories,
  calculateMacros,
} from '@/lib/utils'

export async function getProfile() {
  const session = await auth()
  if (!session?.user?.id) return null

  return prisma.userProfile.findUnique({
    where: { userId: session.user.id },
  })
}

export async function saveOnboarding(data: {
  age: number
  gender: string
  weight: number
  height: number
  activityLevel: string
  goal: string
  rate: string
}) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Unauthorized' }

  const bmr = calculateBMR(data.weight, data.height, data.age, data.gender)
  const tdee = calculateTDEE(bmr, data.activityLevel)
  const targetCalories = calculateTargetCalories(tdee, data.goal, data.rate)
  const macros = calculateMacros(targetCalories, data.weight)

  await prisma.userProfile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      age: data.age,
      gender: data.gender,
      weight: data.weight,
      height: data.height,
      activityLevel: data.activityLevel,
      goal: data.goal,
      targetCalories,
      targetProtein: macros.protein,
      targetCarbs: macros.carbs,
      targetFat: macros.fat,
    },
    update: {
      age: data.age,
      gender: data.gender,
      weight: data.weight,
      height: data.height,
      activityLevel: data.activityLevel,
      goal: data.goal,
      targetCalories,
      targetProtein: macros.protein,
      targetCarbs: macros.carbs,
      targetFat: macros.fat,
    },
  })

  revalidatePath('/dashboard')
  revalidatePath('/profile')
  return { success: true }
}

export async function getUserGoals() {
  const session = await auth()
  if (!session?.user?.id) return null

  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    select: {
      targetCalories: true,
      targetProtein: true,
      targetCarbs: true,
      targetFat: true,
    },
  })

  if (!profile?.targetCalories) {
    return { targetCalories: 2000, targetProtein: 150, targetCarbs: 200, targetFat: 65 }
  }

  return {
    targetCalories: profile.targetCalories,
    targetProtein: profile.targetProtein ?? 150,
    targetCarbs: profile.targetCarbs ?? 200,
    targetFat: profile.targetFat ?? 65,
  }
}
