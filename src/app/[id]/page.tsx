import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { formatDistanceToNow, format } from 'date-fns'
import { prisma } from '@/lib/db'
import { getConfig } from '@/lib/config'
import { DEMO_ITEMS } from '@/lib/demo-data'
import type { MediaItem, MediaType } from '@/types/feed'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { MediaTypeBadge, LibraryBadge } from '@/components/ui/Badge'

async function getItem(id: string): Promise<MediaItem | null> {
  const config = getConfig()

  if (config.demoMode) {
    return DEMO_ITEMS.find((i) => i.id === id) ?? null
  }

  const row = await prisma.mediaItem.findUnique({ where: { id } })
  if (!row || row.visibility !== 'public') return null

  return {
    id: row.id,
    plexKey: row.plexKey,
    title: row.title,
    type: row.type as MediaType,
    year: row.year,
    summary: row.summary,
    poster: row.poster,
    banner: row.banner,
    genres: JSON.parse(row.genres) as string[],
    addedAt: row.addedAt.toISOString(),
    libraryKey: row.libraryKey,
    libraryName: row.libraryName,
    parentTitle: row.parentTitle,
    grandparentTitle: row.grandparentTitle,
    seasonCount: row.seasonCount,
    episodeCount: row.episodeCount,
    duration: row.duration,
    rating: row.rating,
    studio: row.studio,
    visibility: row.visibility as 'public' | 'private',
    createdAt: row.createdAt.toISOString(),
  }
}

export async function generateMetadata({
  params,
}: {
  params: { id: string }
}): Promise<Metadata> {
  const item = await getItem(params.id)
  if (!item) return { title: 'Not Found' }

  return {
    title: item.title,
    description: item.summary ?? undefined,
    openGraph: {
      title: item.title,
      description: item.summary ?? undefined,
      images: item.poster ? [item.poster] : [],
    },
  }
}

function formatDuration(ms: number): string {
  const totalMinutes = Math.round(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) return `${minutes}m`
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`
}

export default async function ItemPage({
  params,
}: {
  params: { id: string }
}) {
  const item = await getItem(params.id)
  if (!item) notFound()

  const addedDate = new Date(item.addedAt)

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <div className="relative h-64 sm:h-80 overflow-hidden bg-canvas-1">
          {item.banner ? (
            <img
              src={item.banner}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              aria-hidden="true"
            />
          ) : item.poster ? (
            <img
              src={item.poster}
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-top blur-sm scale-105"
              aria-hidden="true"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/60 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row gap-6 -mt-20 sm:-mt-28 relative z-10 mb-10">
            <div className="flex-shrink-0 w-32 sm:w-44">
              <div className="aspect-[2/3] rounded-lg overflow-hidden bg-canvas-2 shadow-2xl border border-line">
                {item.poster ? (
                  <img
                    src={item.poster}
                    alt={`${item.title} poster`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-canvas-3">
                    <span className="text-2xl font-bold text-ink-faint font-mono">
                      {item.title.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 pt-2 sm:pt-24">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <MediaTypeBadge type={item.type} />
                {item.libraryName && <LibraryBadge name={item.libraryName} />}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-ink text-balance leading-tight mb-1">
                {item.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-muted text-sm mb-4">
                {item.year && <span className="font-mono">{item.year}</span>}
                {item.duration && (
                  <span className="font-mono">{formatDuration(item.duration)}</span>
                )}
                {item.rating && (
                  <span className="font-mono">{item.rating.toFixed(1)} / 10</span>
                )}
                {item.studio && <span>{item.studio}</span>}
                {item.seasonCount != null && (
                  <span>{item.seasonCount} {item.seasonCount === 1 ? 'season' : 'seasons'}</span>
                )}
                {item.episodeCount != null && (
                  <span>{item.episodeCount} {item.episodeCount === 1 ? 'episode' : 'episodes'}</span>
                )}
              </div>

              {item.genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {item.genres.map((g) => (
                    <span
                      key={g}
                      className="text-xs px-2.5 py-1 rounded-full bg-canvas-2 text-ink-muted border border-line"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {item.summary && (
                <p className="text-ink-muted leading-relaxed max-w-2xl text-sm sm:text-base">
                  {item.summary}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-line pt-6 pb-8">
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm mb-6">
              <div>
                <dt className="text-ink-muted text-xs uppercase tracking-wider font-mono mb-1">
                  Added
                </dt>
                <dd className="text-ink font-mono text-xs">
                  {format(addedDate, 'MMM d, yyyy')}
                  <br />
                  <span className="text-ink-muted">
                    {formatDistanceToNow(addedDate, { addSuffix: true })}
                  </span>
                </dd>
              </div>
              {item.libraryName && (
                <div>
                  <dt className="text-ink-muted text-xs uppercase tracking-wider font-mono mb-1">
                    Library
                  </dt>
                  <dd className="text-ink">{item.libraryName}</dd>
                </div>
              )}
              {item.parentTitle && (
                <div>
                  <dt className="text-ink-muted text-xs uppercase tracking-wider font-mono mb-1">
                    Part of
                  </dt>
                  <dd className="text-ink">{item.parentTitle}</dd>
                </div>
              )}
            </dl>

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-ink-muted hover:text-ink text-sm transition-colors duration-150"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M10 12L6 8l4-4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back to feed
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
