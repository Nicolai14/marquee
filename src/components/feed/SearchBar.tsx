'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

export function SearchBar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initial = searchParams.get('q') ?? ''
  const [value, setValue] = useState(initial)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounce = useRef<ReturnType<typeof setTimeout>>()

  // Keep the field in sync when the query changes from elsewhere (back button)
  useEffect(() => {
    setValue(searchParams.get('q') ?? '')
  }, [searchParams])

  function navigate(next: string) {
    const trimmed = next.trim()
    if (trimmed) {
      router.replace(`/?q=${encodeURIComponent(trimmed)}`)
    } else {
      router.replace('/')
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value
    setValue(next)
    clearTimeout(debounce.current)
    debounce.current = setTimeout(() => navigate(next), 220)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    clearTimeout(debounce.current)
    navigate(value)
    inputRef.current?.blur()
  }

  function clear() {
    setValue('')
    clearTimeout(debounce.current)
    router.replace('/')
    inputRef.current?.focus()
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="relative w-full max-w-md">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10 10l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>

      <input
        ref={inputRef}
        type="search"
        inputMode="search"
        value={value}
        onChange={handleChange}
        placeholder="Titel suchen"
        aria-label="Titel suchen"
        className="w-full rounded-full border border-line bg-canvas-1 py-1.5 pl-9 pr-9 text-sm text-ink placeholder:text-ink-faint transition-colors duration-150 focus:border-amber/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber/40 [&::-webkit-search-cancel-button]:hidden"
      />

      {value && (
        <button
          type="button"
          onClick={clear}
          aria-label="Suche zurücksetzen"
          className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-ink-faint transition-colors duration-150 hover:text-ink active:scale-90"
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
            <path
              d="M3 3l7 7M10 3l-7 7"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </form>
  )
}
