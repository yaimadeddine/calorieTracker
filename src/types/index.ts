export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks'

export interface FoodItem {
  id: string
  name: string
  brand?: string | null
  category?: string | null
  servingSize: number
  servingUnit: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface FoodEntryWithFood {
  id: string
  foodId: string
  mealType: string
  quantity: number
  date: Date
  food: FoodItem
}

export interface DailyTotals {
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface UserGoals {
  targetCalories: number
  targetProtein: number
  targetCarbs: number
  targetFat: number
}

export interface WeightEntryData {
  id: string
  weight: number
  date: Date
  notes?: string | null
}

export interface ProfileData {
  age?: number | null
  gender?: string | null
  height?: number | null
  weight?: number | null
  activityLevel?: string | null
  goal?: string | null
  targetCalories?: number | null
  targetProtein?: number | null
  targetCarbs?: number | null
  targetFat?: number | null
}
