import type { PlexLibrary, PlexMetadata, PlexServerInfo } from '@/types/plex'
import type { MediaItem, MediaType } from '@/types/feed'

export class PlexClient {
  private baseUrl: string
  private token: string

  constructor(baseUrl: string, token: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '')
    this.token = token
  }

  private async fetch<T>(path: string): Promise<T> {
    const url = `${this.baseUrl}${path}`
    const res = await fetch(url, {
      headers: {
        'X-Plex-Token': this.token,
        'Accept': 'application/json',
      },
      next: { revalidate: 0 },
    })

    if (!res.ok) {
      throw new Error(`Plex API error ${res.status}: ${path}`)
    }

    return res.json() as Promise<T>
  }

  async getServerInfo(): Promise<PlexServerInfo> {
    const data = await this.fetch<{ MediaContainer: PlexServerInfo }>('/')
    return data.MediaContainer
  }

  async getLibraries(): Promise<PlexLibrary[]> {
    const data = await this.fetch<{
      MediaContainer: { Directory: PlexLibrary[] }
    }>('/library/sections')
    return data.MediaContainer.Directory ?? []
  }

  async getRecentlyAdded(libraryKey: string, limit = 50): Promise<PlexMetadata[]> {
    const data = await this.fetch<{
      MediaContainer: { Metadata: PlexMetadata[] }
    }>(`/library/sections/${libraryKey}/recentlyAdded?X-Plex-Container-Size=${limit}&X-Plex-Container-Start=0`)
    return data.MediaContainer.Metadata ?? []
  }

  async getAllRecentlyAdded(limit = 50): Promise<PlexMetadata[]> {
    const data = await this.fetch<{
      MediaContainer: { Metadata: PlexMetadata[] }
    }>(`/library/recentlyAdded?X-Plex-Container-Size=${limit}&X-Plex-Container-Start=0`)
    return data.MediaContainer.Metadata ?? []
  }

  async getMetadata(ratingKey: string): Promise<PlexMetadata> {
    const data = await this.fetch<{
      MediaContainer: { Metadata: PlexMetadata[] }
    }>(`/library/metadata/${ratingKey}`)
    return data.MediaContainer.Metadata[0]
  }

  proxyImageUrl(plexPath: string, appUrl: string): string {
    if (!plexPath) return ''
    const encoded = encodeURIComponent(plexPath)
    return `${appUrl}/api/plex/image?path=${encoded}`
  }
}

export function mapPlexTypeToMediaType(plexType: string, libraryType?: string): MediaType {
  switch (plexType) {
    case 'movie':
      return 'movie'
    case 'show':
      return 'show'
    case 'season':
      return 'season'
    case 'episode':
      return 'episode'
    default:
      return 'other'
  }
}

export function plexMetadataToMediaItem(
  meta: PlexMetadata,
  library: { key?: string; title?: string } | undefined,
  appUrl: string
): Omit<MediaItem, 'id' | 'createdAt'> {
  const type = mapPlexTypeToMediaType(meta.type)
  const genres = meta.Genre?.map((g) => g.tag) ?? []

  return {
    plexKey: meta.ratingKey,
    title: meta.title,
    type,
    year: meta.year ?? null,
    summary: meta.summary ?? null,
    poster: meta.thumb
      ? `/api/plex/image?path=${encodeURIComponent(meta.thumb)}`
      : null,
    banner: meta.art
      ? `/api/plex/image?path=${encodeURIComponent(meta.art)}`
      : null,
    genres,
    addedAt: new Date(meta.addedAt * 1000).toISOString(),
    libraryKey: meta.librarySectionID ?? library?.key ?? null,
    libraryName: meta.librarySectionTitle ?? library?.title ?? null,
    parentTitle: meta.parentTitle ?? null,
    grandparentTitle: meta.grandparentTitle ?? null,
    seasonCount: meta.childCount ?? null,
    episodeCount: meta.leafCount ?? null,
    duration: meta.duration ?? null,
    rating: meta.rating ?? null,
    studio: meta.studio ?? null,
    visibility: 'public',
  }
}
