import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getConfig, validateAdminToken } from '@/lib/config'
import { PlexClient, plexMetadataToMediaItem } from '@/lib/plex'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '') ?? null

  if (!validateAdminToken(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const config = getConfig()

  if (!config.isConfigured) {
    return NextResponse.json(
      { error: 'Plex server not configured' },
      { status: 400 }
    )
  }

  const client = new PlexClient(config.plex.url, config.plex.token)
  let itemsAdded = 0
  let errors: string[] = []

  try {
    const allLibraries = await client.getLibraries()
    const libraries = config.plex.libraryKeys.length > 0
      ? allLibraries.filter((l) => config.plex.libraryKeys.includes(l.key))
      : allLibraries

    for (const library of libraries) {
      try {
        const items = await client.getRecentlyAdded(library.key, 100)

        for (const meta of items) {
          try {
            const itemData = plexMetadataToMediaItem(
              meta,
              { key: library.key, title: library.title },
              config.app.url
            )

            const existing = await prisma.mediaItem.findUnique({
              where: { plexKey: meta.ratingKey },
            })

            if (!existing) {
              await prisma.mediaItem.create({
                data: {
                  ...itemData,
                  genres: JSON.stringify(itemData.genres),
                  addedAt: new Date(itemData.addedAt),
                },
              })
              itemsAdded++
            } else {
              await prisma.mediaItem.update({
                where: { plexKey: meta.ratingKey },
                data: {
                  libraryKey: itemData.libraryKey,
                  libraryName: itemData.libraryName,
                },
              })
            }
          } catch (err) {
            errors.push(`Item ${meta.ratingKey}: ${err instanceof Error ? err.message : String(err)}`)
          }
        }
      } catch (err) {
        errors.push(`Library ${library.key}: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    await prisma.syncLog.create({
      data: {
        type: 'manual',
        status: errors.length === 0 ? 'success' : 'error',
        message: errors.length > 0 ? errors.slice(0, 3).join('; ') : null,
        itemsAdded,
      },
    })

    return NextResponse.json({
      success: true,
      itemsAdded,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    console.error('Sync error:', error)

    await prisma.syncLog.create({
      data: {
        type: 'manual',
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
        itemsAdded,
      },
    })

    return NextResponse.json(
      { error: 'Sync failed', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
