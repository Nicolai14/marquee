import { NextRequest, NextResponse } from 'next/server'
import { getConfig } from '@/lib/config'

export const dynamic = 'force-dynamic'

const ALLOWED_PATHS = /^\/library\/(metadata|sections|media)\//

export async function GET(request: NextRequest) {
  const config = getConfig()
  const { searchParams } = request.nextUrl

  if (config.demoMode || !config.isConfigured) {
    return new NextResponse(null, { status: 404 })
  }

  const path = searchParams.get('path')
  if (!path) {
    return new NextResponse(null, { status: 400 })
  }

  if (!ALLOWED_PATHS.test(path)) {
    return new NextResponse(null, { status: 403 })
  }

  try {
    const url = `${config.plex.url}${path}`
    const res = await fetch(url, {
      headers: {
        'X-Plex-Token': config.plex.token,
      },
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      return new NextResponse(null, { status: res.status })
    }

    const contentType = res.headers.get('content-type') ?? 'image/jpeg'
    const buffer = await res.arrayBuffer()

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      },
    })
  } catch (error) {
    console.error('Plex image proxy error:', error)
    return new NextResponse(null, { status: 502 })
  }
}
