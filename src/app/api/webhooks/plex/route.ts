import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getConfig } from '@/lib/config'
import { plexMetadataToMediaItem } from '@/lib/plex'
import type { PlexWebhookPayload } from '@/types/plex'

export const dynamic = 'force-dynamic'

const HANDLED_EVENTS = new Set(['library.new', 'library.on.deck'])

export async function POST(request: NextRequest) {
  const config = getConfig()

  const webhookSecret = request.nextUrl.searchParams.get('secret')
  if (!config.webhookSecret || webhookSecret !== config.webhookSecret) {
    return new NextResponse(null, { status: 401 })
  }

  let payload: PlexWebhookPayload

  try {
    const contentType = request.headers.get('content-type') ?? ''

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const rawPayload = formData.get('payload')
      if (!rawPayload || typeof rawPayload !== 'string') {
        return new NextResponse(null, { status: 400 })
      }
      payload = JSON.parse(rawPayload) as PlexWebhookPayload
    } else if (contentType.includes('application/json')) {
      payload = (await request.json()) as PlexWebhookPayload
    } else {
      return new NextResponse(null, { status: 415 })
    }
  } catch {
    return new NextResponse(null, { status: 400 })
  }

  if (!HANDLED_EVENTS.has(payload.event)) {
    return new NextResponse(null, { status: 204 })
  }

  const meta = payload.Metadata
  if (!meta?.ratingKey) {
    return new NextResponse(null, { status: 400 })
  }

  try {
    const itemData = plexMetadataToMediaItem(
      meta,
      undefined,
      config.app.url
    )

    await prisma.mediaItem.upsert({
      where: { plexKey: meta.ratingKey },
      create: {
        ...itemData,
        genres: JSON.stringify(itemData.genres),
        addedAt: new Date(itemData.addedAt),
      },
      update: {
        title: itemData.title,
        type: itemData.type,
        year: itemData.year,
        summary: itemData.summary,
        poster: itemData.poster,
        banner: itemData.banner,
        genres: JSON.stringify(itemData.genres),
        seasonCount: itemData.seasonCount,
        episodeCount: itemData.episodeCount,
        rating: itemData.rating,
        libraryKey: itemData.libraryKey,
        libraryName: itemData.libraryName,
      },
    })

    await prisma.syncLog.create({
      data: {
        type: 'webhook',
        status: 'success',
        message: `${payload.event}: ${meta.title}`,
        itemsAdded: 1,
      },
    })

    return new NextResponse(null, { status: 200 })
  } catch (error) {
    console.error('Webhook processing error:', error)

    await prisma.syncLog.create({
      data: {
        type: 'webhook',
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
        itemsAdded: 0,
      },
    })

    return new NextResponse(null, { status: 500 })
  }
}
