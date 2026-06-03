'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signIn } from 'next-auth/react'
import { toast } from 'sonner'
import { Zap, Eye, EyeOff } from 'lucide-react'

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
})

type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const router = useRouter()
  const [showPw, setShowPw] = useState(false)
  const [isPending, startTransition] = useTransition()

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = (data: FormData) => {
    startTransition(async () => {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })
      if (result?.error) {
        toast.error('Invalid email or password')
      } else {
        router.push('/dashboard')
        router.refresh()
      }
    })
  }

  return (
    <div className="w-full max-w-sm">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #34D399, #10B981)' }}>
            <Zap size={18} strokeWidth={2.6} fill="white" color="white" />
          </div>
          <span className="text-xl font-bold" style={{ letterSpacing: -0.4 }}>CalTrack</span>
        </div>
        <h1 className="text-2xl font-bold mb-1" style={{ letterSpacing: -0.5 }}>Welcome back</h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Sign in to continue tracking</p>
      </div>

      <div className="rounded-2xl p-6 border" style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow)',
      }}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Email
            </label>
            <input
              {...register('email')}
              type="email"
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 rounded-xl border text-sm outline-none transition-colors"
              style={{
                background: 'var(--surface-2)',
                borderColor: errors.email ? '#EF4444' : 'var(--border-strong)',
                color: 'var(--foreground)',
              }}
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Password
            </label>
            <div className="relative">
              <input
                {...register('password')}
                type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 pr-11 rounded-xl border text-sm outline-none"
                style={{
                  background: 'var(--surface-2)',
                  borderColor: errors.password ? '#EF4444' : 'var(--border-strong)',
                  color: 'var(--foreground)',
                }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-faint)' }}>
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full h-12 rounded-xl font-semibold text-white text-sm disabled:opacity-50 transition-all"
            style={{ background: 'var(--accent)', boxShadow: '0 6px 18px rgba(16,185,129,0.3)' }}
          >
            {isPending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>

      <p className="text-center text-sm mt-4" style={{ color: 'var(--text-muted)' }}>
        No account?{' '}
        <Link href="/register" className="font-semibold" style={{ color: 'var(--accent-text)' }}>
          Create one
        </Link>
      </p>
    </div>
  )
}
