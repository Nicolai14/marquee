import type { MediaItem } from '@/types/feed'

export type Category = 'movie' | 'series' | 'anime'

export const CATEGORY_VALUES: Array<Category | 'all'> = ['all', 'movie', 'series', 'anime']

type CategorizableItem = Pick<MediaItem, 'libraryName' | 'type'>

// Map an item to a top-level category based on its Plex library.
// Anime and Serien are both Plex "show" libraries, so the library name
// is the only reliable signal to tell them apart.
export function categorize(item: CategorizableItem): Category | null {
  const lib = item.libraryName?.toLowerCase().trim() ?? ''

  if (lib.includes('anime')) return 'anime'
  if (lib.includes('serie') || lib.includes('series')) return 'series'
  if (lib.includes('film') || lib.includes('movie')) return 'movie'

  // Fallback when library name is missing
  if (item.type === 'movie') return 'movie'
  if (item.type === 'show' || item.type === 'season' || item.type === 'episode') return 'series'

  return null
}

export function matchesCategory(item: CategorizableItem, value: string): boolean {
  if (!value || value === 'all') return true
  return categorize(item) === value
}
