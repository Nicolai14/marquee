import { formatDistanceToNow } from 'date-fns'
import { de } from 'date-fns/locale'
import type { MediaItem } from '@/types/feed'

const NEW_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

export function relativeAdded(addedAt: string): string {
  return formatDistanceToNow(new Date(addedAt), { addSuffix: true, locale: de })
}

export function isNewRelease(addedAt: string): boolean {
  return Date.now() - new Date(addedAt).getTime() < NEW_WINDOW_MS
}

export interface EnrichedItem {
  item: MediaItem
  addedLabel: string
  isNew: boolean
}

// Computed on the server at request time so client components render a stable
// string and never hit a hydration mismatch on relative timestamps.
export function enrich(item: MediaItem): EnrichedItem {
  return {
    item,
    addedLabel: relativeAdded(item.addedAt),
    isNew: isNewRelease(item.addedAt),
  }
}
