import { clsx } from 'clsx'
import type { MediaType } from '@/types/feed'

const TYPE_LABELS: Record<MediaType, string> = {
  movie: 'Film',
  show: 'Series',
  season: 'Season',
  episode: 'Episode',
  anime: 'Anime',
  documentary: 'Doc',
  other: 'Media',
}

const TYPE_STYLES: Record<MediaType, string> = {
  movie: 'bg-amber/10 text-amber border-amber/25',
  show: 'bg-sky-400/10 text-sky-400 border-sky-400/25',
  season: 'bg-sky-400/10 text-sky-400 border-sky-400/25',
  episode: 'bg-sky-400/10 text-sky-400 border-sky-400/25',
  anime: 'bg-violet-400/10 text-violet-400 border-violet-400/25',
  documentary: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/25',
  other: 'bg-canvas-3 text-ink-muted border-line',
}

type BadgeSize = 'xs' | 'sm' | 'md'

interface BadgeProps {
  type: MediaType
  size?: BadgeSize
  className?: string
}

const SIZE_CLASSES: Record<BadgeSize, string> = {
  xs: 'px-1.5 py-0 text-[10px]',
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-0.5 text-xs',
}

export function MediaTypeBadge({ type, size = 'sm', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded font-mono tracking-wide uppercase border',
        SIZE_CLASSES[size],
        TYPE_STYLES[type] ?? TYPE_STYLES.other,
        className
      )}
    >
      {TYPE_LABELS[type] ?? type}
    </span>
  )
}

interface LibraryBadgeProps {
  name: string
  className?: string
}

export function LibraryBadge({ name, className }: LibraryBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-mono',
        'bg-amber/10 text-amber border border-amber/20',
        className
      )}
    >
      {name}
    </span>
  )
}

interface DemoBadgeProps {
  className?: string
}

export function DemoBadge({ className }: DemoBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-mono tracking-wide',
        'bg-canvas-2 text-ink-faint border border-line',
        className
      )}
    >
      Demo
    </span>
  )
}
