'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { addWeightEntry } from '@/actions/weight'
import { WeightLineChart } from '@/components/dashboard/weight-line-chart'
import { Settings, Plus, X, Minus } from 'lucide-react'

interface WeightEntry {
  id: string
  weight: number
  date: string
}

interface ProgressClientProps {
  weightEntries: WeightEntry[]
  startWeight: number | null
  goalWeight: number | null
  profile: { weight?: number | null; goal?: string | null } | null
}

export function ProgressClient({ weightEntries, startWeight, goalWeight }: ProgressClientProps) {
  const [showAddWeight, setShowAddWeight] = useState(false)
  const [newWeight, setNewWeight] = useState('')
  const [isPending, startTransition] = useTransition()

  const current = weightEntries.at(-1)?.weight ?? null
  const change = current && startWeight ? current - startWeight : null
  const chartData = weightEntries.map(e => ({ weight: e.weight, date: new Date(e.date) }))

  const parsed = parseFloat(newWeight)
  const isValid = !isNaN(parsed) && parsed >= 20 && parsed <= 400

  const open = () => {
    setNewWeight(current?.toString() ?? '')
    setShowAddWeight(true)
  }
  const close = () => { setShowAddWeight(false); setNewWeight('') }

  const nudge = (delta: number) => {
    const base = parseFloat(newWeight) || current || 70
    setNewWeight(String(+(Math.max(20, Math.min(400, base + delta)).toFixed(1))))
  }

  const save = () => {
    if (!isValid) { toast.error('Enter a valid weight (20–400 kg)'); return }
    startTransition(async () => {
      await addWeightEntry({ weight: parsed })
      toast.success(`Logged ${parsed} kg`)
      close()
    })
  }

  return (
    <div className="max-w-lg mx-auto px-4">
      {/* Header */}
      <div className="flex items-end justify-between pt-12 pb-4">
        <div>
          <p className="text-[13px] font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>Weight & trends</p>
          <h1 className="text-[30px] font-bold" style={{ letterSpacing: -0.6 }}>Progress</h1>
        </div>
        <button className="w-9 h-9 rounded-xl border flex items-center justify-center"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--text-muted)' }}>
          <Settings size={18} strokeWidth={1.9} />
        </button>
      </div>

      <div className="flex flex-col gap-4 pb-6">
        {/* Chart card */}
        <div className="rounded-2xl p-4 border"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[12.5px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Current weight</p>
              <div className="flex items-baseline gap-2">
                {current ? (
                  <>
                    <span className="text-[34px] font-bold tabular-nums" style={{ letterSpacing: -1 }}>{current}</span>
                    <span className="text-[15px] font-semibold" style={{ color: 'var(--text-muted)' }}>kg</span>
                    {change !== null && (
                      <span className="text-[13px] font-bold ml-1"
                        style={{ color: change < 0 ? '#10B981' : '#F43F5E' }}>
                        {change > 0 ? '+' : ''}{change.toFixed(1)} kg
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-xl font-semibold" style={{ color: 'var(--text-faint)' }}>No data yet</span>
                )}
              </div>
            </div>
            <button onClick={open}
              className="flex items-center gap-1.5 h-9 px-4 rounded-xl text-sm font-semibold flex-shrink-0"
              style={{ background: 'var(--accent)', color: 'white', boxShadow: '0 4px 14px rgba(16,185,129,0.35)' }}>
              <Plus size={15} strokeWidth={2.4} />
              Log weight
            </button>
          </div>
          <WeightLineChart data={chartData} goal={goalWeight ?? undefined} height={170} />
        </div>

        {/* Stats */}
        {current && (
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl p-4 border"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
              <p className="text-xs font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Start</p>
              <p className="text-[22px] font-bold" style={{ letterSpacing: -0.5 }}>{startWeight} kg</p>
            </div>
            <div className="rounded-2xl p-4 border"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
              <p className="text-xs font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Goal</p>
              <p className="text-[22px] font-bold" style={{ color: 'var(--accent-text)', letterSpacing: -0.5 }}>
                {goalWeight ? `${goalWeight} kg` : 'Not set'}
              </p>
            </div>
          </div>
        )}

        {/* History */}
        {weightEntries.length > 0 && (
          <div className="rounded-2xl border overflow-hidden"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
            <div className="px-4 py-3.5 border-b" style={{ borderColor: 'var(--border)' }}>
              <h2 className="font-bold">Weight history</h2>
            </div>
            {[...weightEntries].reverse().slice(0, 10).map(entry => (
              <div key={entry.id} className="flex items-center justify-between px-4 py-3 border-t"
                style={{ borderColor: 'var(--border)' }}>
                <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                  {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <span className="text-base font-bold tabular-nums">{entry.weight} kg</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Log weight bottom sheet ── */}
      {showAddWeight && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end"
          style={{ background: 'rgba(2,6,23,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={close}
        >
          {/* Sheet panel — fixed height so button is always visible */}
          <div
            className="w-full flex flex-col"
            style={{
              background: 'var(--surface)',
              borderRadius: '24px 24px 0 0',
              border: '1px solid var(--border)',
              borderBottom: 'none',
              boxShadow: '0 -12px 40px rgba(2,6,23,0.25)',
              /* keep it compact so button stays on screen */
              maxHeight: '85vh',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* drag pill */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-[5px] rounded-full" style={{ background: 'var(--border-strong)' }} />
            </div>

            {/* scrollable body */}
            <div className="flex-1 overflow-y-auto px-5 pt-3 pb-4">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-bold">Log weight</h3>
                <button onClick={close}
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                  <X size={16} strokeWidth={2.2} />
                </button>
              </div>

              {/* stepper row */}
              <div className="flex items-center justify-center gap-3 mb-4">
                <button onClick={() => nudge(-0.1)}
                  className="w-12 h-12 rounded-2xl border flex items-center justify-center flex-shrink-0"
                  style={{ border: '1px solid var(--border)', background: 'var(--surface-2)' }}>
                  <Minus size={20} strokeWidth={2.4} />
                </button>

                <div className="relative flex-1 max-w-[160px]">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={newWeight}
                    onChange={e => setNewWeight(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && save()}
                    placeholder={current?.toString() ?? '75.0'}
                    step={0.1}
                    autoFocus
                    className="w-full text-center font-bold tabular-nums rounded-2xl border outline-none"
                    style={{
                      height: 64,
                      fontSize: 30,
                      letterSpacing: -1,
                      background: 'var(--surface-2)',
                      borderColor: !newWeight || isValid ? 'var(--border-strong)' : '#F43F5E',
                      color: 'var(--foreground)',
                    }}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold pointer-events-none"
                    style={{ color: 'var(--text-faint)' }}>
                    kg
                  </span>
                </div>

                <button onClick={() => nudge(0.1)}
                  className="w-12 h-12 rounded-2xl border flex items-center justify-center flex-shrink-0"
                  style={{ border: '1px solid var(--border)', background: 'var(--surface-2)' }}>
                  <Plus size={20} strokeWidth={2.4} />
                </button>
              </div>

              {/* quick nudge chips */}
              <div className="flex justify-center gap-2">
                {[-1, -0.5, +0.5, +1].map(d => (
                  <button key={d} onClick={() => nudge(d)}
                    className="h-8 px-3.5 rounded-xl text-sm font-semibold border"
                    style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
                    {d > 0 ? `+${d}` : d}
                  </button>
                ))}
              </div>
            </div>

            {/* ── sticky save button — always visible ── */}
            <div className="flex-shrink-0 px-5 pt-3 pb-8 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                onClick={save}
                disabled={isPending || !isValid}
                className="w-full font-semibold text-base text-white rounded-2xl disabled:opacity-40 transition-opacity"
                style={{
                  height: 52,
                  background: 'var(--accent)',
                  boxShadow: isValid ? '0 6px 18px rgba(16,185,129,0.35)' : 'none',
                }}
              >
                {isPending ? 'Saving…' : isValid ? `Save — ${parsed} kg` : 'Enter a weight'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
