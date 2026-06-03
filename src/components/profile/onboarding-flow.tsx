'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { saveOnboarding } from '@/actions/profile'
import { calculateBMR, calculateTDEE, calculateTargetCalories, calculateMacros, fmt } from '@/lib/utils'
import { Ring } from '@/components/shared/ring'
import { ChevronLeft, ArrowRight, Check } from 'lucide-react'

interface OnboardingData {
  age: number
  gender: string
  weight: number
  height: number
  activityLevel: string
  goal: string
  rate: string
}

interface OnboardingFlowProps {
  onClose: () => void
  onComplete: () => void
  initialData?: {
    age?: number | null
    gender?: string | null
    weight?: number | null
    height?: number | null
    activityLevel?: string | null
    goal?: string | null
  }
}

const TOTAL_STEPS = 5

export function OnboardingFlow({ onClose, onComplete, initialData }: OnboardingFlowProps) {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<OnboardingData>({
    age: initialData?.age ?? 28,
    gender: initialData?.gender ?? 'male',
    weight: initialData?.weight ?? 75,
    height: initialData?.height ?? 175,
    activityLevel: initialData?.activityLevel ?? 'moderate',
    goal: initialData?.goal ?? 'maintain',
    rate: 'moderate',
  })
  const [isPending, startTransition] = useTransition()

  const set = <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => {
    setData(prev => ({ ...prev, [key]: value }))
  }

  const bmr = calculateBMR(data.weight, data.height, data.age, data.gender)
  const tdee = calculateTDEE(bmr, data.activityLevel)
  const targetCalories = calculateTargetCalories(tdee, data.goal, data.rate)
  const macros = calculateMacros(targetCalories, data.weight)

  const isResult = step === TOTAL_STEPS

  const handleComplete = () => {
    startTransition(async () => {
      const result = await saveOnboarding(data)
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success('Plan saved!')
      onComplete()
    })
  }

  return (
    <div className="fixed inset-0 z-[90] flex flex-col"
      style={{ background: 'var(--background)', animation: 'ctSlideUp .34s cubic-bezier(.22,1,.36,1)' }}>

      {/* Header */}
      <div className="px-5 pt-14 pb-2 flex-shrink-0">
        <div className="flex items-center gap-3.5 mb-4">
          <button onClick={step === 0 ? onClose : () => setStep(s => s - 1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center border flex-shrink-0"
            style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
            <ChevronLeft size={17} strokeWidth={2.2} />
          </button>
          {!isResult && (
            <>
              <div className="flex-1 flex gap-1.5">
                {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                  <div key={i} className="flex-1 h-1.5 rounded-full transition-colors"
                    style={{ background: i <= step ? 'var(--accent)' : 'var(--border)' }} />
                ))}
              </div>
              <button onClick={onClose} className="text-[13px] font-semibold flex-shrink-0"
                style={{ color: 'var(--text-faint)' }}>Skip</button>
            </>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 pb-5">
        {!isResult && (
          <div className="mb-6">
            <h2 className="text-[28px] font-bold leading-tight" style={{ letterSpacing: -0.8 }}>
              {['About you', 'Your body', 'Activity level', 'Your goal', 'Target pace'][step]}
            </h2>
            <p className="text-[14.5px] font-medium mt-1.5" style={{ color: 'var(--text-muted)' }}>
              {[
                'This personalizes your targets',
                'Used to estimate your energy needs',
                'How active are you day to day?',
                'What are you working toward?',
                'How fast do you want to get there?',
              ][step]}
            </p>
          </div>
        )}

        {step === 0 && (
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Age</p>
            <BigStepper value={data.age} onChange={v => set('age', v)} unit="years" min={14} max={90} />
            <p className="text-sm font-semibold mt-4 mb-2.5" style={{ color: 'var(--text-muted)' }}>Gender</p>
            <div className="flex gap-2.5">
              {[['male', 'Male'], ['female', 'Female'], ['other', 'Other']].map(([v, l]) => (
                <button key={v} onClick={() => set('gender', v)}
                  className="flex-1 h-12 rounded-2xl text-[14.5px] font-semibold border transition-all"
                  style={{
                    background: data.gender === v ? 'var(--accent-soft)' : 'var(--surface)',
                    color: data.gender === v ? 'var(--accent-text)' : 'var(--text-muted)',
                    borderColor: data.gender === v ? 'var(--accent)' : 'var(--border)',
                  }}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Weight</p>
            <BigStepper value={data.weight} onChange={v => set('weight', v)} unit="kg" min={40} max={200} />
            <p className="text-sm font-semibold mt-4 mb-1" style={{ color: 'var(--text-muted)' }}>Height</p>
            <BigStepper value={data.height} onChange={v => set('height', v)} unit="cm" min={130} max={220} />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-3">
            {[
              { value: 'sedentary', title: 'Sedentary', sub: 'Little or no exercise' },
              { value: 'light', title: 'Lightly active', sub: '1–3 workouts / week' },
              { value: 'moderate', title: 'Moderately active', sub: '3–5 workouts / week' },
              { value: 'active', title: 'Very active', sub: '6+ workouts / week' },
            ].map(opt => (
              <OptionCard key={opt.value} {...opt} selected={data.activityLevel === opt.value}
                onClick={() => set('activityLevel', opt.value)} />
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-3">
            {[
              { value: 'lose', title: 'Lose weight', sub: 'Cut fat, keep muscle' },
              { value: 'maintain', title: 'Maintain', sub: 'Stay at current weight' },
              { value: 'gain', title: 'Gain weight', sub: 'Build size and strength' },
            ].map(opt => (
              <OptionCard key={opt.value} {...opt} selected={data.goal === opt.value}
                onClick={() => set('goal', opt.value)} />
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-3">
            {data.goal === 'maintain' ? (
              <OptionCard title="Maintain weight" sub="Eat at your energy expenditure" selected onClick={() => {}} />
            ) : (
              <>
                {[
                  { value: 'aggressive', title: 'Aggressive', sub: `~0.75 kg / week · ${data.goal === 'lose' ? '−' : '+'}825 cal` },
                  { value: 'moderate', title: 'Moderate', sub: `~0.5 kg / week · ${data.goal === 'lose' ? '−' : '+'}550 cal` },
                  { value: 'slow', title: 'Slow & steady', sub: `~0.25 kg / week · ${data.goal === 'lose' ? '−' : '+'}275 cal` },
                ].map(opt => (
                  <OptionCard key={opt.value} {...opt} selected={data.rate === opt.value}
                    onClick={() => set('rate', opt.value)} />
                ))}
              </>
            )}
          </div>
        )}

        {isResult && (
          <div className="text-center pt-2">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full mb-5"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
              <Check size={14} strokeWidth={3} />
              <span className="text-[12.5px] font-bold">Your plan is ready</span>
            </div>
            <Ring value={1} max={1} size={210} stroke={16} color="#10B981" colorHi="#34D399" track="rgba(15,23,42,0.07)">
              <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Daily target</p>
              <p className="text-[52px] font-bold tabular-nums leading-none" style={{ letterSpacing: -2 }}>
                {fmt(targetCalories)}
              </p>
              <p className="text-sm font-semibold mt-1" style={{ color: 'var(--text-muted)' }}>calories</p>
            </Ring>
            <div className="grid grid-cols-3 gap-2.5 mt-6">
              {[
                { label: 'Protein', value: macros.protein, color: '#6366F1' },
                { label: 'Carbs', value: macros.carbs, color: '#F59E0B' },
                { label: 'Fat', value: macros.fat, color: '#F43F5E' },
              ].map(item => (
                <div key={item.label} className="rounded-2xl p-3.5 border" style={{
                  background: 'var(--surface)', borderColor: 'var(--border)',
                }}>
                  <div className="w-2.5 h-2.5 rounded-full mx-auto mb-2" style={{ background: item.color }} />
                  <p className="text-[22px] font-bold tabular-nums">{item.value}g</p>
                  <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-muted)' }}>{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-5 py-4 border-t" style={{ borderColor: 'var(--border)', background: 'var(--background)' }}>
        {isResult ? (
          <button onClick={handleComplete} disabled={isPending}
            className="w-full h-14 rounded-[15px] font-semibold text-white text-base flex items-center justify-center gap-2 disabled:opacity-50"
            style={{ background: 'var(--accent)', boxShadow: '0 6px 18px rgba(16,185,129,0.35)' }}>
            Start tracking <ArrowRight size={19} strokeWidth={2.4} />
          </button>
        ) : (
          <button onClick={() => setStep(s => s + 1)}
            className="w-full h-14 rounded-[15px] font-semibold text-white text-base"
            style={{ background: 'var(--accent)', boxShadow: '0 6px 18px rgba(16,185,129,0.35)' }}>
            Continue
          </button>
        )}
      </div>
    </div>
  )
}

function BigStepper({ value, onChange, unit, step = 1, min, max }: {
  value: number; onChange: (v: number) => void; unit: string; step?: number; min: number; max: number
}) {
  return (
    <div className="flex items-center justify-center gap-4 py-5">
      <button onClick={() => onChange(Math.max(min, value - step))}
        className="w-14 h-14 rounded-2xl border flex items-center justify-center font-bold text-xl"
        style={{ border: '1px solid var(--border)', background: 'var(--surface)', boxShadow: 'var(--shadow-sm)' }}>
        −
      </button>
      <div className="flex items-baseline gap-1.5">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={e => {
            const v = parseFloat(e.target.value)
            if (!isNaN(v)) onChange(Math.max(min, Math.min(max, v)))
          }}
          className="w-28 text-center font-bold tabular-nums rounded-2xl border outline-none"
          style={{
            fontSize: 44, letterSpacing: -2, height: 68,
            background: 'var(--surface-2)', borderColor: 'var(--border-strong)', color: 'var(--foreground)',
          }}
        />
        <span className="text-lg font-semibold" style={{ color: 'var(--text-muted)' }}>{unit}</span>
      </div>
      <button onClick={() => onChange(Math.min(max, value + step))}
        className="w-14 h-14 rounded-2xl border flex items-center justify-center font-bold text-xl"
        style={{ border: '1px solid var(--border)', background: 'var(--surface)', boxShadow: 'var(--shadow-sm)' }}>
        +
      </button>
    </div>
  )
}

function OptionCard({ title, sub, selected, onClick }: {
  title: string; sub?: string; selected: boolean; onClick: () => void
}) {
  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-3.5 p-4 rounded-2xl text-left border transition-all"
      style={{
        background: selected ? 'var(--accent-soft)' : 'var(--surface)',
        borderWidth: 1.5,
        borderColor: selected ? 'var(--accent)' : 'var(--border)',
        boxShadow: selected ? 'none' : 'var(--shadow-sm)',
      }}>
      <div className="flex-1">
        <p className="text-base font-bold" style={{ letterSpacing: -0.2 }}>{title}</p>
        {sub && <p className="text-[13px] font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
      </div>
      <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
        style={{
          borderColor: selected ? 'var(--accent)' : 'var(--border-strong)',
          background: selected ? 'var(--accent)' : 'transparent',
        }}>
        {selected && <Check size={12} color="white" strokeWidth={3} />}
      </div>
    </button>
  )
}
