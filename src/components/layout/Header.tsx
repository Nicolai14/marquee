import Link from 'next/link'
import { DemoBadge } from '@/components/ui/Badge'
import { LogoutButton } from '@/components/ui/LogoutButton'
import { getConfig } from '@/lib/config'

interface HeaderProps {
  itemCount?: number
}

export function Header({ itemCount }: HeaderProps) {
  const config = getConfig()

  return (
    <header className="border-b border-line bg-canvas/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <span
                className="relative flex-shrink-0 w-6 h-6 flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="absolute inset-0 rounded-full bg-amber/10 group-hover:bg-amber/20 transition-colors duration-200" />
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="text-amber relative z-10"
                >
                  <path d="M1 2h12M1 5.5h8M1 9h12M1 12.5h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
              <span className="font-semibold tracking-tight text-ink group-hover:text-amber transition-colors duration-150">
                {config.app.name}
              </span>
            </Link>

            {config.demoMode && <DemoBadge />}

            {config.plex.serverName && (
              <>
                <span className="text-line w-px h-4 bg-line hidden sm:block" aria-hidden="true" />
                <span className="text-ink-faint text-sm hidden sm:inline truncate max-w-40 font-mono">
                  {config.plex.serverName}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {itemCount !== undefined && (
              <span className="text-ink-faint text-xs font-mono tabular-nums hidden sm:inline">
                {itemCount.toLocaleString()} titles
              </span>
            )}
            {config.authEnabled && <LogoutButton />}
            <Link
              href="/api/feed"
              target="_blank"
              rel="noopener"
              className="text-ink-faint hover:text-amber transition-colors duration-150 p-1.5 rounded-md hover:bg-canvas-2"
              title="JSON Feed"
              aria-label="Open JSON feed"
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
