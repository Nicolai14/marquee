import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getConfig } from '@/lib/config'
import { DEMO_ITEMS } from '@/lib/demo-data'
import type { MediaItem, MediaType, FeedResponse } from '@/types/feed'
import { matchesCategory } from '@/lib/categories'

export const dynamic = 'force-dynamic'

function deduplicateItems(items: MediaItem[]): MediaItem[] {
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

export async function GET(request: NextRequest) {
  const config = getConfig()
  const { searchParams } = request.nextUrl

  const type = searchParams.get('type')
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') ?? '20', 10)))
  const skip = (page - 1) * pageSize

  try {
    if (config.demoMode) {
      let items = deduplicateItems(DEMO_ITEMS)
      if (type && type !== 'all') {
        items = items.filter((i) => matchesCategory(i, type))
      }
      const paginated = items.slice(skip, skip + pageSize)
      const response: FeedResponse = {
        items: paginated,
        total: items.length,
        page,
        pageSize,
        hasMore: skip + pageSize < items.length,
      }
      return NextResponse.json(response)
    }

    const rows = await prisma.mediaItem.findMany({
      where: { visibility: 'public' },
      orderBy: { addedAt: 'desc' },
      take: 500,
    })

    const allItems: MediaItem[] = rows.map((row) => ({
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
    }))

    let deduped = deduplicateItems(allItems)

    if (type && type !== 'all') {
      deduped = deduped.filter((i) => matchesCategory(i, type))
    }

    const total = deduped.length
    const paginated = deduped.slice(skip, skip + pageSize)

    const response: FeedResponse = {
      items: paginated,
      total,
      page,
      pageSize,
      hasMore: skip + pageSize < total,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Feed API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
