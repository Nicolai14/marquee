'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

function LoginForm() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!password || loading) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (res.ok) {
        const raw = searchParams.get('next') ?? '/'
        const safePath = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/'
        router.push(safePath)
        router.refresh()
      } else {
        setError('Wrong password')
        setPassword('')
      }
    } catch {
      setError('Connection error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="password" className="block text-xs font-mono text-ink-muted uppercase tracking-wider mb-2">
          Access Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-canvas-1 border border-line rounded-lg px-4 py-3 text-ink placeholder-ink-faint text-sm focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/20 transition-colors duration-150"
          placeholder="Enter your password"
          autoFocus
          autoComplete="current-password"
        />
      </div>

      {error && (
        <p className="text-red-400 text-sm font-mono">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading || !password}
        className="w-full bg-amber hover:bg-amber-hover disabled:opacity-40 disabled:cursor-not-allowed text-canvas font-semibold py-3 rounded-lg transition-all duration-150 active:scale-[0.98] text-sm tracking-wide"
      >
        {loading ? 'Checking...' : 'Enter'}
      </button>
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-canvas p-4">
      {/* Subtle amber glow in background */}
      <div
        className="fixed inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 60%, rgba(200,137,58,0.07) 0%, transparent 70%)',
        }}
      />

      <div className="relative w-full max-w-sm card-stagger" style={{ '--card-i': 0 } as React.CSSProperties}>
        {/* Card */}
        <div className="bg-canvas-1 border border-line rounded-2xl p-8">
          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-8">
            <span className="w-8 h-8 flex items-center justify-center rounded-full bg-amber/10 flex-shrink-0">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M1 2h12M1 5.5h8M1 9h12M1 12.5h8"
                  stroke="#c8893a"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="font-semibold text-ink tracking-tight">Marquee</span>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h1 className="text-xl font-bold text-ink mb-1">Private collection</h1>
            <p className="text-ink-muted text-sm">Password required to view this feed.</p>
          </div>

          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
