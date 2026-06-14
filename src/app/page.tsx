import { Suspense } from 'react'
import type { Metadata } from 'next'
import { prisma } from '@/lib/db'
import { getConfig } from '@/lib/config'
import { DEMO_ITEMS } from '@/lib/demo-data'
import type { MediaItem, MediaType } from '@/types/feed'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { HeroSection } from '@/components/feed/HeroSection'
import { FilterBar } from '@/components/feed/FilterBar'
import { MediaCard } from '@/components/feed/MediaCard'
import { LoadingGrid } from '@/components/ui/LoadingSpinner'

export const metadata: Metadata = {
  title: 'Recently Added',
}

export const revalidate = 60

function dbItemToMediaItem(item: {
  id: string
  plexKey: string
  title: string
  type: string
  year: number | null
  summary: string | null
  poster: string | null
  banner: string | null
  genres: string
  addedAt: Date
  libraryKey: string | null
  libraryName: string | null
  parentTitle: string | null
  grandparentTitle: string | null
  seasonCount: number | null
  episodeCount: number | null
  duration: number | null
  rating: number | null
  studio: string | null
  visibility: string
  createdAt: Date
}): MediaItem {
  return {
    id: item.id,
    plexKey: item.plexKey,
    title: item.title,
    type: item.type as MediaType,
    year: item.year,
    summary: item.summary,
    poster: item.poster,
    banner: item.banner,
    genres: JSON.parse(item.genres) as string[],
    addedAt: item.addedAt.toISOString(),
    libraryKey: item.libraryKey,
    libraryName: item.libraryName,
    parentTitle: item.parentTitle,
    grandparentTitle: item.grandparentTitle,
    seasonCount: item.seasonCount,
    episodeCount: item.episodeCount,
    duration: item.duration,
    rating: item.rating,
    studio: item.studio,
    visibility: item.visibility as 'public' | 'private',
    createdAt: item.createdAt.toISOString(),
  }
}

function deduplicateItems(items: MediaItem[]): MediaItem[] {
  // items is sorted by addedAt desc (most recent first)
  const seen = new Set<string>()
  const result: MediaItem[] = []

  for (const item of items) {
    let key: string
    let entry = item

    if (item.type === 'episode' && item.grandparentTitle) {
      key = `show:${item.grandparentTitle.toLowerCase().trim()}`
      entry = { ...item, title: item.grandparentTitle, type: 'show' as MediaType }
    } else if (item.type === 'season' && item.parentTitle) {
      key = `show:${item.parentTitle.toLowerCase().trim()}`
      entry = { ...item, title: item.parentTitle, type: 'show' as MediaType }
    } else if (item.type === 'show') {
      key = `show:${item.title.toLowerCase().trim()}`
    } else if (item.type === 'movie') {
      key = `movie:${item.title.toLowerCase().trim()}`
    } else {
      key = `${item.type}:${item.id}`
    }

    if (!seen.has(key)) {
      seen.add(key)
      result.push(entry)
    }
  }

  return result
}

async function getItems(type?: string): Promise<MediaItem[]> {
  const config = getConfig()

  if (config.demoMode) {
    const items = deduplicateItems(DEMO_ITEMS)
    if (type && type !== 'all') {
      if (type === 'anime') {
        return items.filter((i) => i.libraryName?.toLowerCase().includes('anime'))
      } else if (type === 'documentary') {
        return items.filter(
          (i) =>
            i.libraryName?.toLowerCase().includes('doc') ||
            i.libraryName?.toLowerCase().includes('documentary')
        )
      }
      return items.filter((i) => i.type === type)
    }
    return items
  }

  const rows = await prisma.mediaItem.findMany({
    where: { visibility: 'public' },
    orderBy: { addedAt: 'desc' },
    take: 300,
  })

  const all = rows.map(dbItemToMediaItem)
  const deduped = deduplicateItems(all)

  if (type && type !== 'all') {
    if (type === 'anime') {
      return deduped.filter((i) => i.libraryName?.toLowerCase().includes('anime'))
    } else if (type === 'documentary') {
      return deduped.filter(
        (i) =>
          i.libraryName?.toLowerCase().includes('doc') ||
          i.libraryName?.toLowerCase().includes('documentary')
      )
    }
    return deduped.filter((i) => i.type === type)
  }

  return deduped.slice(0, 80)
}

async function getCounts(): Promise<Partial<Record<MediaType | 'all', number>>> {
  const config = getConfig()

  if (config.demoMode) {
    const items = deduplicateItems(DEMO_ITEMS)
    return {
      all: items.length,
      movie: items.filter((i) => i.type === 'movie').length,
      show: items.filter((i) => i.type === 'show').length,
    }
  }

  const rows = await prisma.mediaItem.findMany({
    where: { visibility: 'public' },
    orderBy: { addedAt: 'desc' },
    take: 500,
    select: {
      id: true,
      type: true,
      title: true,
      grandparentTitle: true,
      parentTitle: true,
      libraryName: true,
    },
  })

  const minimal = rows.map((r) => ({
    id: r.id,
    type: r.type as MediaType,
    title: r.title,
    grandparentTitle: r.grandparentTitle,
    parentTitle: r.parentTitle,
    libraryName: r.libraryName,
  }))

  const seen = new Set<string>()
  let movies = 0
  let shows = 0

  for (const item of minimal) {
    let key: string
    let resolvedType = item.type

    if (item.type === 'episode' && item.grandparentTitle) {
      key = `show:${item.grandparentTitle.toLowerCase().trim()}`
      resolvedType = 'show'
    } else if (item.type === 'season' && item.parentTitle) {
      key = `show:${item.parentTitle.toLowerCase().trim()}`
      resolvedType = 'show'
    } else if (item.type === 'show') {
      key = `show:${item.title.toLowerCase().trim()}`
    } else if (item.type === 'movie') {
      key = `movie:${item.title.toLowerCase().trim()}`
    } else {
      key = `${item.type}:${item.id}`
    }

    if (!seen.has(key)) {
      seen.add(key)
      if (resolvedType === 'movie') movies++
      if (resolvedType === 'show') shows++
    }
  }

  return { all: movies + shows, movie: movies, show: shows }
}

interface PageProps {
  searchParams: { type?: string }
}

export default async function FeedPage({ searchParams }: PageProps) {
  const type = searchParams.type

  const [items, counts] = await Promise.all([getItems(type), getCounts()])

  const heroItems = items.slice(0, 3)
  const gridItems = items.slice(3)

  return (
    <div className="min-h-[100dvh] flex flex-col bg-canvas">
      <Header itemCount={counts.all} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {items.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <HeroSection items={heroItems} />

            <div className="mt-10 mb-5 flex items-center justify-between gap-4">
              <Suspense fallback={null}>
                <FilterBar counts={counts} />
              </Suspense>
            </div>

            {gridItems.length > 0 && (
              <Suspense fallback={<LoadingGrid />}>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 gap-y-7">
                  {gridItems.map((item, i) => (
                    <div
                      key={item.id}
                      className="card-stagger"
                      style={{ '--card-i': i } as React.CSSProperties}
                    >
                      <MediaCard item={item} priority={i < 5} />
                    </div>
                  ))}
                </div>
              </Suspense>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

function EmptyState() {
  const config = getConfig()

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
      <div className="w-16 h-16 rounded-full bg-canvas-2 flex items-center justify-center mb-6">
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          className="text-ink-faint"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="22" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M11 10l6 4-6 4V10z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {config.isConfigured ? (
        <>
          <h1 className="text-xl font-semibold text-ink mb-2">No media yet</h1>
          <p className="text-ink-muted text-sm max-w-sm mb-6">
            Your Plex server is connected. Configure a webhook or trigger a manual sync to populate your feed.
          </p>
          <code className="text-xs font-mono bg-canvas-2 border border-line px-3 py-2 rounded text-ink-muted">
            POST /api/admin/sync
          </code>
        </>
      ) : (
        <>
          <h1 className="text-xl font-semibold text-ink mb-2">Not configured</h1>
          <p className="text-ink-muted text-sm max-w-sm mb-6">
            Connect your Plex server to start your media feed.
          </p>
          <a
            href="https://github.com/your-username/marquee#setup"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber hover:text-amber-hover text-sm transition-colors duration-150"
          >
            Setup guide
          </a>
        </>
      )}
    </div>
  )
}
