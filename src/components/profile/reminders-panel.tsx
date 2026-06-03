'use client'

import { useState, useTransition, useOptimistic } from 'react'
import { toast } from 'sonner'
import { createReminder, toggleReminder, deleteReminder } from '@/actions/reminders'
import { Bell, Plus, Trash2, X, Check } from 'lucide-react'

const ALL_DAYS = [
  { key: 'mon', short: 'M' },
  { key: 'tue', short: 'T' },
  { key: 'wed', short: 'W' },
  { key: 'thu', short: 'T' },
  { key: 'fri', short: 'F' },
  { key: 'sat', short: 'S' },
  { key: 'sun', short: 'S' },
]

interface Reminder {
  id: string
  label: string
  time: string
  days: string[]
  enabled: boolean
}

interface RemindersPanelProps {
  initial: Reminder[]
  onClose: () => void
}

export function RemindersPanel({ initial, onClose }: RemindersPanelProps) {
  const [reminders, setReminders] = useOptimistic(initial)
  const [showAdd, setShowAdd] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleToggle = (id: string) => {
    startTransition(async () => {
      setReminders(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r))
      await toggleReminder(id)
    })
  }

  const handleDelete = (id: string) => {
    startTransition(async () => {
      setReminders(prev => prev.filter(r => r.id !== id))
      await deleteReminder(id)
      toast.success('Reminder deleted')
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      style={{ background: 'rgba(2,6,23,0.55)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full flex flex-col"
        style={{
          background: 'var(--surface)',
          borderRadius: '24px 24px 0 0',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          boxShadow: '0 -12px 40px rgba(2,6,23,0.25)',
          maxHeight: '85vh',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* pill */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-[5px] rounded-full" style={{ background: 'var(--border-strong)' }} />
        </div>

        {/* header */}
        <div className="flex items-center justify-between px-5 pt-2 pb-4 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[10px] flex items-center justify-center"
              style={{ background: 'rgba(99,102,241,0.12)', color: '#6366F1' }}>
              <Bell size={17} strokeWidth={2} />
            </div>
            <h3 className="text-lg font-bold">Reminders</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-1.5 h-8 px-3 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--accent)', color: 'white' }}>
              <Plus size={15} strokeWidth={2.5} /> Add
            </button>
            <button onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}>
              <X size={16} strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* list */}
        <div className="flex-1 overflow-y-auto px-5 pb-8">
          {reminders.length === 0 && !showAdd ? (
            <div className="text-center py-10">
              <Bell size={32} color="var(--text-faint)" strokeWidth={1.5} className="mx-auto mb-3" />
              <p className="font-semibold mb-1">No reminders yet</p>
              <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                Get nudged to log your meals on time
              </p>
              <button onClick={() => setShowAdd(true)}
                className="h-9 px-5 rounded-xl text-sm font-semibold text-white"
                style={{ background: 'var(--accent)' }}>
                Create reminder
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {reminders.map(r => (
                <ReminderRow
                  key={r.id}
                  reminder={r}
                  onToggle={() => handleToggle(r.id)}
                  onDelete={() => handleDelete(r.id)}
                />
              ))}
            </div>
          )}

          {showAdd && (
            <AddReminderForm
              onCancel={() => setShowAdd(false)}
              onSave={async (data) => {
                startTransition(async () => {
                  const res = await createReminder(data)
                  if ('error' in res) { toast.error(res.error); return }
                  toast.success('Reminder created')
                  setShowAdd(false)
                })
              }}
              isPending={isPending}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function ReminderRow({ reminder, onToggle, onDelete }: {
  reminder: Reminder
  onToggle: () => void
  onDelete: () => void
}) {
  const activeDays = reminder.days
  const [h, m] = reminder.time.split(':')
  const hour = parseInt(h)
  const timeLabel = `${hour > 12 ? hour - 12 : hour || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`

  return (
    <div className="rounded-2xl p-4 border flex items-center gap-3"
      style={{
        background: reminder.enabled ? 'var(--surface)' : 'var(--surface-2)',
        borderColor: reminder.enabled ? 'var(--border)' : 'var(--border)',
        boxShadow: reminder.enabled ? 'var(--shadow-sm)' : 'none',
        opacity: reminder.enabled ? 1 : 0.6,
      }}>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1.5">
          <span className="text-xl font-bold tabular-nums">{timeLabel}</span>
          <span className="text-sm font-semibold truncate" style={{ color: 'var(--text-muted)' }}>
            {reminder.label}
          </span>
        </div>
        <div className="flex gap-1">
          {ALL_DAYS.map((d, i) => {
            const active = activeDays.includes(d.key)
            return (
              <div key={d.key}
                className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold"
                style={{
                  background: active ? 'var(--accent)' : 'var(--surface-2)',
                  color: active ? 'white' : 'var(--text-faint)',
                }}>
                {d.short}
              </div>
            )
          })}
        </div>
      </div>

      {/* toggle switch */}
      <button onClick={onToggle}
        className="relative flex-shrink-0"
        style={{ width: 44, height: 26 }}>
        <div className="absolute inset-0 rounded-full transition-colors"
          style={{ background: reminder.enabled ? 'var(--accent)' : 'var(--border-strong)' }} />
        <div className="absolute top-[3px] w-5 h-5 rounded-full bg-white transition-all"
          style={{
            left: reminder.enabled ? 21 : 3,
            boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
          }} />
      </button>

      <button onClick={onDelete}
        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ color: '#F43F5E', background: 'rgba(244,63,94,0.08)' }}>
        <Trash2 size={15} strokeWidth={2} />
      </button>
    </div>
  )
}

function AddReminderForm({ onCancel, onSave, isPending }: {
  onCancel: () => void
  onSave: (data: { label: string; time: string; days: string[] }) => void
  isPending: boolean
}) {
  const [label, setLabel] = useState('Log meal')
  const [time, setTime] = useState('12:00')
  const [days, setDays] = useState<string[]>(['mon', 'tue', 'wed', 'thu', 'fri'])

  const toggleDay = (day: string) => {
    setDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])
  }

  return (
    <div className="mt-3 rounded-2xl p-4 border"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
      <p className="text-sm font-bold mb-3">New reminder</p>

      <div className="mb-3">
        <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Label</label>
        <input
          value={label}
          onChange={e => setLabel(e.target.value)}
          maxLength={60}
          className="w-full h-10 px-3 rounded-xl border text-sm font-semibold outline-none"
          style={{ background: 'var(--surface-2)', borderColor: 'var(--border-strong)', color: 'var(--foreground)' }}
          placeholder="e.g. Log breakfast"
        />
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Time</label>
        <input
          type="time"
          value={time}
          onChange={e => setTime(e.target.value)}
          className="h-10 px-3 rounded-xl border text-sm font-semibold outline-none"
          style={{
            background: 'var(--surface-2)', borderColor: 'var(--border-strong)',
            color: 'var(--foreground)', minWidth: 130,
          }}
        />
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>Days</label>
        <div className="flex gap-1.5">
          {ALL_DAYS.map(d => {
            const active = days.includes(d.key)
            return (
              <button key={d.key} onClick={() => toggleDay(d.key)}
                className="flex-1 h-9 rounded-xl text-xs font-bold transition-all"
                style={{
                  background: active ? 'var(--accent)' : 'var(--surface-2)',
                  color: active ? 'white' : 'var(--text-faint)',
                  border: `1px solid ${active ? 'transparent' : 'var(--border)'}`,
                }}>
                {d.short}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={onCancel}
          className="flex-1 h-10 rounded-xl text-sm font-semibold border"
          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--surface-2)' }}>
          Cancel
        </button>
        <button
          onClick={() => { if (days.length > 0 && label.trim()) onSave({ label: label.trim(), time, days }) }}
          disabled={isPending || days.length === 0 || !label.trim()}
          className="flex-1 h-10 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-40"
          style={{ background: 'var(--accent)' }}>
          <Check size={15} strokeWidth={2.5} /> Save
        </button>
      </div>
    </div>
  )
}
