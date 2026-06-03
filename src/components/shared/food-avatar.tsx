const CAT_COLORS: Record<string, string> = {
  protein: '#6366F1',
  dairy: '#0EA5E9',
  carb: '#F59E0B',
  fruit: '#EC4899',
  veg: '#10B981',
  fat: '#F43F5E',
  drink: '#14B8A6',
  snack: '#A855F7',
  meal: '#F97316',
}

interface FoodAvatarProps {
  name: string
  category?: string | null
  size?: number
}

export function FoodAvatar({ name, category, size = 42 }: FoodAvatarProps) {
  const color = CAT_COLORS[category ?? ''] ?? '#10B981'
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 13,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: color + '1A',
        color,
        fontWeight: 700,
        fontSize: size * 0.42,
      }}
    >
      {name[0]}
    </div>
  )
}
