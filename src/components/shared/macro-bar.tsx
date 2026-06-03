interface MacroBarProps {
  label: string
  value: number
  goal: number
  unit?: string
  color: string
}

export function MacroBar({ label, value, goal, unit = 'g', color }: MacroBarProps) {
  const pct = Math.max(0, Math.min(1, goal ? value / goal : 0))
  return (
    <div className="flex-1">
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="text-xs font-semibold text-[var(--text-muted)]">{label}</span>
      </div>
      <div className="text-sm font-bold text-[var(--foreground)] tabular-nums mb-1.5">
        {Math.round(value)}
        <span className="text-[var(--text-faint)] font-semibold"> / {goal}{unit}</span>
      </div>
      <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct * 100}%`, background: color }}
        />
      </div>
    </div>
  )
}
