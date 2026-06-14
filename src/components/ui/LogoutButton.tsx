'use client'

import { useRouter } from 'next/navigation'

export function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="text-ink-faint hover:text-ink text-xs font-mono transition-colors duration-150 px-2 py-1 rounded hover:bg-canvas-2"
      title="Sign out"
    >
      Sign out
    </button>
  )
}
