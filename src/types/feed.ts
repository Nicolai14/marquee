export type MediaType =
  | 'movie'
  | 'show'
  | 'season'
  | 'episode'
  | 'anime'
  | 'documentary'
  | 'other'

export interface MediaItem {
  id: string
  plexKey: string
  title: string
  type: MediaType
  year: number | null
  summary: string | null
  poster: string | null
  banner: string | null
  genres: string[]
  addedAt: string
  libraryKey: string | null
  libraryName: string | null
  parentTitle: string | null
  grandparentTitle: string | null
  seasonCount: number | null
  episodeCount: number | null
  duration: number | null
  rating: number | null
  studio: string | null
  visibility: 'public' | 'private'
  createdAt: string
}

export interface FeedResponse {
  items: MediaItem[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export interface FeedFilters {
  type?: MediaType | 'all'
  page?: number
  pageSize?: number
  search?: string
}

export type SyncStatus = 'idle' | 'syncing' | 'error' | 'success'

export interface ServerStatus {
  connected: boolean
  serverName: string | null
  version: string | null
  libraries: PlexLibrarySummary[]
  lastSync: string | null
  demoMode: boolean
}

export interface PlexLibrarySummary {
  key: string
  title: string
  type: string
  count: number
}
