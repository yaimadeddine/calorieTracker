'use client'

import { useState, useMemo } from 'react'

interface DataPoint {
  weight: number
  date: Date
}

interface WeightLineChartProps {
  data: DataPoint[]
  height?: number
  goal?: number
  showGoal?: boolean
  interactive?: boolean
  color?: string
}

export function WeightLineChart({
  data,
  height = 170,
  goal,
  showGoal = true,
  interactive = true,
  color = '#10B981',
}: WeightLineChartProps) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 360, H = height, padX = 14, padTop = 18, padBot = 24

  const chartData = useMemo(() =>
    data.map(d => ({
      w: d.weight,
      d: d.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    })), [data])

  if (chartData.length < 2) {
    return (
      <div className="flex items-center justify-center h-20 text-sm" style={{ color: 'var(--text-faint)' }}>
        Add more weight entries to see your trend
      </div>
    )
  }

  const ws = chartData.map(d => d.w)
  let lo = Math.min(...ws, showGoal && goal ? goal : Infinity)
  let hi = Math.max(...ws)
  const range = (hi - lo) || 1
  lo -= range * 0.18; hi += range * 0.18

  const x = (i: number) => padX + (i / (chartData.length - 1)) * (W - padX * 2)
  const y = (w: number) => padTop + (1 - (w - lo) / (hi - lo)) * (H - padTop - padBot)
  const pts = chartData.map((d, i) => [x(i), y(d.w)])
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  const area = `${line} L ${x(chartData.length - 1).toFixed(1)} ${H - padBot} L ${padX} ${H - padBot} Z`
  const gid = useMemo(() => 'wc' + Math.random().toString(36).slice(2, 7), [])

  const move = (e: React.MouseEvent<SVGElement> | React.TouchEvent<SVGElement>) => {
    if (!interactive) return
    const r = e.currentTarget.getBoundingClientRect()
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
    const px = ((clientX - r.left) / r.width) * W
    let best = 0, bd = Infinity
    pts.forEach((p, i) => { const d = Math.abs(p[0] - px); if (d < bd) { bd = d; best = i } })
    setHover(best)
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H}
      style={{ display: 'block', touchAction: 'none' }}
      onMouseMove={move} onMouseLeave={() => setHover(null)}
      onTouchStart={move} onTouchMove={move}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.2} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {showGoal && goal != null && (
        <g>
          <line x1={padX} x2={W - padX} y1={y(goal)} y2={y(goal)}
            stroke="rgba(100,116,139,0.5)" strokeWidth="1.2" strokeDasharray="3 4" />
          <text x={W - padX} y={y(goal) - 5} textAnchor="end" fontSize="10" fontWeight="600"
            fill="rgba(100,116,139,0.7)" fontFamily="Inter">Goal {goal}</text>
        </g>
      )}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={hover === i ? 5 : 3}
          fill="var(--surface)" stroke={color} strokeWidth="2.4" />
      ))}
      {hover != null && (
        <g>
          <line x1={pts[hover][0]} x2={pts[hover][0]} y1={padTop - 6} y2={H - padBot}
            stroke={color} strokeWidth="1" opacity="0.3" />
          <rect x={Math.min(Math.max(pts[hover][0] - 30, 2), W - 62)} y={2} width="60" height="30" rx="7" fill="var(--foreground)" />
          <text x={Math.min(Math.max(pts[hover][0], 32), W - 32)} y={14} textAnchor="middle"
            fontSize="11" fontWeight="700" fill="var(--surface)" fontFamily="Inter">
            {chartData[hover].w} kg
          </text>
          <text x={Math.min(Math.max(pts[hover][0], 32), W - 32)} y={26} textAnchor="middle"
            fontSize="9" fill="rgba(148,163,184,0.8)" fontFamily="Inter">
            {chartData[hover].d}
          </text>
        </g>
      )}
    </svg>
  )
}
