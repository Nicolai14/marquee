import Link from 'next/link'
import { Suspense } from 'react'
import { DemoBadge } from '@/components/ui/Badge'
import { LogoutButton } from '@/components/ui/LogoutButton'
import { SearchBar } from '@/components/feed/SearchBar'
import { getConfig } from '@/lib/config'

interface HeaderProps {
  itemCount?: number
}

export function Header({ itemCount }: HeaderProps) {
  const config = getConfig()

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center gap-3">
          <Link href="/" className="group flex flex-shrink-0 items-center gap-2.5">
            <span
              className="relative flex h-6 w-6 flex-shrink-0 items-center justify-center"
              aria-hidden="true"
            >
              <span className="absolute inset-0 rounded-full bg-amber/10 transition-colors duration-200 group-hover:bg-amber/20" />
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="relative z-10 text-amber">
                <path
                  d="M1 2h12M1 5.5h8M1 9h12M1 12.5h8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="hidden font-semibold tracking-tight text-ink transition-colors duration-150 group-hover:text-amber sm:inline">
              {config.app.name}
            </span>
          </Link>

          {config.demoMode && <DemoBadge />}

          <div className="flex flex-1 justify-center px-2">
            <Suspense fallback={<div className="h-9 w-full max-w-md" />}>
              <SearchBar />
            </Suspense>
          </div>

          <div className="flex flex-shrink-0 items-center gap-3">
            {itemCount !== undefined && (
              <span className="hidden font-mono text-xs tabular-nums text-ink-faint md:inline">
                {itemCount.toLocaleString('de-DE')} Titel
              </span>
            )}
            {config.authEnabled && <LogoutButton />}
            <Link
              href="/api/feed"
              target="_blank"
              rel="noopener"
              className="rounded-md p-1.5 text-ink-faint transition-colors duration-150 hover:bg-canvas-2 hover:text-amber"
              title="JSON Feed"
              aria-label="JSON-Feed öffnen"
            >
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
                <path
                  d="M2 11.5a.75.75 0 101.5 0 .75.75 0 00-1.5 0zM2 7.5C5.5 7.5 8.5 10.5 8.5 14M2 4C7.25 4 11.5 8.25 11.5 13.5M2 1C8.9 1 14.5 6.6 14.5 13.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
