'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import { motion, useReducedMotion } from 'motion/react'
import type { MediaType } from '@/types/feed'

const FILTERS: Array<{ label: string; value: MediaType | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Movies', value: 'movie' },
  { label: 'TV Shows', value: 'show' },
  { label: 'Anime', value: 'anime' },
  { label: 'Docs', value: 'documentary' },
]

interface FilterBarProps {
  counts?: Partial<Record<MediaType | 'all', number>>
}

export function FilterBar({ counts }: FilterBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const current = (searchParams.get('type') ?? 'all') as MediaType | 'all'
  const reduce = useReducedMotion()

  function handleFilter(value: MediaType | 'all') {
    const params = new URLSearchParams(searchParams.toString())
    if (value === 'all') {
      params.delete('type')
    } else {
      params.set('type', value)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <nav
      className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-1"
      aria-label="Filter by media type"
    >
      {FILTERS.map(({ label, value }) => {
        const count = counts?.[value]
        const isActive = current === value

        return (
          <button
            key={value}
            onClick={() => handleFilter(value)}
            className={clsx(
              'relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap',
              'transition-colors duration-150',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber',
              isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
            )}
            aria-current={isActive ? 'page' : undefined}
          >
            {/* Sliding bubble background */}
            {isActive && (
              <motion.div
                layoutId="filter-bubble"
                className="absolute inset-0 rounded-full bg-canvas-2 border border-line"
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: 'spring', duration: 0.35, bounce: 0.15 }
                }
              />
            )}

            <span className="relative z-10">{label}</span>

            {count !== undefined && count > 0 && (
              <span
                className={clsx(
                  'relative z-10 text-xs font-mono tabular-nums',
                  isActive ? 'text-amber' : 'text-ink-faint'
                )}
              >
                {count}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
