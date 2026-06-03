'use server'

import { prisma } from '@/lib/db'
import { signIn, signOut } from '@/lib/auth'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { redirect } from 'next/navigation'

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export async function registerUser(data: {
  name: string
  email: string
  password: string
}) {
  const parsed = registerSchema.safeParse(data)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validation error" }
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  })

  if (existing) {
    return { error: 'An account with this email already exists' }
  }

  const hashedPassword = await bcrypt.hash(parsed.data.password, 12)

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      password: hashedPassword,
    },
  })

  return { success: true }
}

export async function loginUser(data: { email: string; password: string }) {
  try {
    await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })
    return { success: true }
  } catch {
    return { error: 'Invalid email or password' }
  }
}

export async function logoutUser() {
  await signOut({ redirect: false })
  redirect('/login')
}
