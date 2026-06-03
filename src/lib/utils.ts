import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}

export function calculateBMR(
  weight: number,
  height: number,
  age: number,
  gender: string
): number {
  if (gender === 'female') {
    return 10 * weight + 6.25 * height - 5 * age - 161
  }
  return 10 * weight + 6.25 * height - 5 * age + 5
}

export function calculateTDEE(bmr: number, activityLevel: string): number {
  const multipliers: Record<string, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
  }
  return bmr * (multipliers[activityLevel] ?? 1.2)
}

export function calculateTargetCalories(
  tdee: number,
  goal: string,
  rate: string = 'moderate'
): number {
  const rateAdj: Record<string, number> = {
    aggressive: 825,
    moderate: 550,
    slow: 275,
  }
  const adj = rateAdj[rate] ?? 550
  if (goal === 'lose') return Math.round((tdee - adj) / 10) * 10
  if (goal === 'gain') return Math.round((tdee + Math.min(adj, 500)) / 10) * 10
  return Math.round(tdee / 10) * 10
}

export function calculateMacros(
  calories: number,
  weight: number
): { protein: number; carbs: number; fat: number } {
  const protein = Math.round(weight * 2.0)
  const fat = Math.round((calories * 0.25) / 9)
  const carbs = Math.round((calories - protein * 4 - fat * 9) / 4)
  return { protein, carbs, fat }
}

export function getTodayDate(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
}
