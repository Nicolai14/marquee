import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/db'
import { getConfig } from '@/lib/config'
import { DEMO_ITEMS } from '@/lib/demo-data'
import type { MediaItem, MediaType } from '@/types/feed'
import { categorize, matchesCategory, type Category } from '@/lib/categories'
import { enrich } from '@/lib/media'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { HeroSection } from '@/components/feed/HeroSection'
import { FilterBar } from '@/components/feed/FilterBar'
import { CategorySlider } from '@/components/feed/CategorySlider'
import { MediaCard } from '@/components/feed/MediaCard'

export const metadata: Metadata = {
  title: 'Zuletzt hinzugefügt',
}

export const revalidate = 60

const SLIDER_LIMIT = 20

const CATEGORY_SECTIONS: Array<{ value: Category; title: string; accent: string }> = [
  { value: 'anime', title: 'Anime', accent: '#a78bfa' },
  { value: 'movie', title: 'Filme', accent: '#c8893a' },
  { value: 'series', title: 'Serien', accent: '#60a5fa' },
]

const CATEGORY_LABELS: Record<Category, string> = {
  anime: 'Anime',
  movie: 'Filme',
  series: 'Serien',
}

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

type CategoryCounts = { all: number; movie: number; series: number; anime: number }

function countByCategory(items: MediaItem[]): CategoryCounts {
  const counts: CategoryCounts = { all: items.length, movie: 0, series: 0, anime: 0 }
  for (const item of items) {
    const cat = categorize(item)
    if (cat) counts[cat]++
  }
  return counts
}

async function getAllItems(): Promise<MediaItem[]> {
  const config = getConfig()

  if (config.demoMode) {
    return deduplicateItems(DEMO_ITEMS)
  }

  const rows = await prisma.mediaItem.findMany({
    where: { visibility: 'public' },
    orderBy: { addedAt: 'desc' },
    take: 5000,
  })

  return deduplicateItems(rows.map(dbItemToMediaItem))
}

function MediaGrid({ items }: { items: MediaItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((item, i) => {
        const e = enrich(item)
        return (
          <div
            key={item.id}
            className="card-stagger"
            style={{ '--card-i': i % 10 } as React.CSSProperties}
          >
            <MediaCard item={e.item} addedLabel={e.addedLabel} isNew={e.isNew} priority={i < 5} />
          </div>
        )
      })}
    </div>
  )
}

interface PageProps {
  searchParams: { type?: string; q?: string }
}

export default async function FeedPage({ searchParams }: PageProps) {
  const type = searchParams.type
  const query = searchParams.q?.trim() ?? ''
  const allItems = await getAllItems()
  const counts = countByCategory(allItems)

  if (allItems.length === 0) {
    return (
      <Shell itemCount={0}>
        <EmptyState />
      </Shell>
    )
  }

  // Search view: matches across every title
  if (query) {
    const needle = query.toLowerCase()
    const results = allItems.filter((i) => i.title.toLowerCase().includes(needle))

    return (
      <Shell itemCount={counts.all}>
        <div className="mb-6 flex items-baseline gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Suche</h1>
          <span className="text-sm text-ink-muted">
            {results.length} {results.length === 1 ? 'Treffer' : 'Treffer'} für „{query}"
          </span>
        </div>

        {results.length > 0 ? (
          <MediaGrid items={results} />
        ) : (
          <p className="py-16 text-center text-sm text-ink-muted">
            Keine Titel gefunden für „{query}".
          </p>
        )}
      </Shell>
    )
  }

  // Filtered single-category view: full grid
  if (type && type !== 'all') {
    const filtered = allItems.filter((i) => matchesCategory(i, type))
    const label = CATEGORY_LABELS[type as Category] ?? 'Alle'

    return (
      <Shell itemCount={counts.all}>
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{label}</h1>
            <span className="font-mono text-sm tabular-nums text-ink-faint">{filtered.length}</span>
          </div>
          <Suspense fallback={null}>
            <FilterBar counts={counts} />
          </Suspense>
        </div>

        {filtered.length > 0 ? (
          <MediaGrid items={filtered} />
        ) : (
          <p className="py-16 text-center text-sm text-ink-muted">
            Keine Titel in dieser Kategorie.
          </p>
        )}
      </Shell>
    )
  }

  // Default home: hero + category sliders
  const hero = allItems.slice(0, 3)

  return (
    <Shell itemCount={counts.all}>
      <div className="space-y-14">
        <HeroSection items={hero} />

        {CATEGORY_SECTIONS.map((section, idx) => {
          const items = allItems
            .filter((i) => categorize(i) === section.value)
            .slice(0, SLIDER_LIMIT)
          if (items.length === 0) return null

          return (
            <CategorySlider
              key={section.value}
              title={section.title}
              count={counts[section.value] ?? 0}
              href={`/?type=${section.value}`}
              accent={section.accent}
              sectionIndex={idx}
            >
              {items.map((item, i) => {
                const e = enrich(item)
                return (
                  <div key={item.id} className="w-40 shrink-0 snap-start sm:w-44">
                    <MediaCard
                      item={e.item}
                      addedLabel={e.addedLabel}
                      isNew={e.isNew}
                      priority={idx === 0 && i < 4}
                    />
                  </div>
                )
              })}
            </CategorySlider>
          )
        })}
      </div>
    </Shell>
  )
}

function Shell({ itemCount, children }: { itemCount: number; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas">
      <Header itemCount={itemCount} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      <Footer />
    </div>
  )
}

function EmptyState() {
  const config = getConfig()

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-canvas-2">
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
          <h1 className="mb-2 text-xl font-semibold text-ink">Noch keine Medien</h1>
          <p className="mb-6 max-w-sm text-sm text-ink-muted">
            Dein Plex-Server ist verbunden. Richte einen Webhook ein oder starte eine manuelle
            Synchronisierung, um den Feed zu füllen.
          </p>
          <code className="rounded border border-line bg-canvas-2 px-3 py-2 font-mono text-xs text-ink-muted">
            POST /api/admin/sync
          </code>
        </>
      ) : (
        <>
          <h1 className="mb-2 text-xl font-semibold text-ink">Nicht konfiguriert</h1>
          <p className="mb-6 max-w-sm text-sm text-ink-muted">
            Verbinde deinen Plex-Server, um deinen Medien-Feed zu starten.
          </p>
          <Link
            href="https://github.com/Nicolai14/marquee#setup"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-amber transition-colors duration-150 hover:text-amber-hover"
          >
            Setup-Anleitung
          </Link>
        </>
      )}
    </div>
  )
}
