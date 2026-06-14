import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getConfig, validateAdminToken } from '@/lib/config'
import { PlexClient } from '@/lib/plex'
import type { ServerStatus } from '@/types/feed'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '') ?? null

  if (!validateAdminToken(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const config = getConfig()

  const lastSyncLog = await prisma.syncLog.findFirst({
    where: { status: 'success' },
    orderBy: { createdAt: 'desc' },
  })

  if (!config.isConfigured) {
    const status: ServerStatus = {
      connected: false,
      serverName: null,
      version: null,
      libraries: [],
      lastSync: lastSyncLog?.createdAt.toISOString() ?? null,
      demoMode: config.demoMode,
    }
    return NextResponse.json(status)
  }

  try {
    const client = new PlexClient(config.plex.url, config.plex.token)

    const [serverInfo, libraries] = await Promise.all([
      client.getServerInfo(),
      client.getLibraries(),
    ])

    const librarySummaries = await Promise.all(
      libraries.map(async (lib) => {
        const count = await prisma.mediaItem.count({
          where: { libraryKey: lib.key },
        })
        return {
          key: lib.key,
          title: lib.title,
          type: lib.type,
          count,
        }
      })
    )

    const status: ServerStatus = {
      connected: true,
      serverName: serverInfo.friendlyName,
      version: serverInfo.version,
      libraries: librarySummaries,
      lastSync: lastSyncLog?.createdAt.toISOString() ?? null,
      demoMode: config.demoMode,
    }

    return NextResponse.json(status)
  } catch (error) {
    console.error('Status check error:', error)

    const status: ServerStatus = {
      connected: false,
      serverName: config.plex.serverName,
      version: null,
      libraries: [],
      lastSync: lastSyncLog?.createdAt.toISOString() ?? null,
      demoMode: config.demoMode,
    }

    return NextResponse.json({
      ...status,
      error: error instanceof Error ? error.message : 'Connection failed',
    })
  }
}
