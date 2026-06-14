import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getConfig } from '@/lib/config'
import { DEMO_ITEMS } from '@/lib/demo-data'
import type { MediaItem, MediaType } from '@/types/feed'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const config = getConfig()
  const { id } = params

  try {
    if (config.demoMode) {
      const item = DEMO_ITEMS.find((i) => i.id === id)
      if (!item) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
      }
      return NextResponse.json(item)
    }

    const row = await prisma.mediaItem.findUnique({ where: { id } })

    if (!row || row.visibility !== 'public') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const item: MediaItem = {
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

    return NextResponse.json(item)
  } catch (error) {
    console.error('Feed item API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
