'use client'

import { useMemo } from 'react'

let ringId = 0

interface RingProps {
  value: number
  max: number
  size?: number
  stroke?: number
  color?: string
  colorHi?: string
  track?: string
  children?: React.ReactNode
  rounded?: boolean
}

export function Ring({
  value,
  max,
  size = 132,
  stroke = 12,
  color = '#10B981',
  colorHi,
  track = 'rgba(0,0,0,0.07)',
  children,
  rounded = true,
}: RingProps) {
  const id = useMemo(() => 'rg' + (++ringId), [])
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(1, max ? value / max : 0))
  const off = c * (1 - pct)

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {colorHi && (
          <defs>
            <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colorHi} />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
          </defs>
        )}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={colorHi ? `url(#${id})` : color}
          strokeWidth={stroke}
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={off}
          strokeLinecap={rounded ? 'round' : 'butt'}
          style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(.22,1,.36,1)' }}
        />
      </svg>
      {children && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', textAlign: 'center',
        }}>
          {children}
        </div>
      )}
    </div>
  )
}
