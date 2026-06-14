import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import type { MediaItem } from '@/types/feed'
import { MediaTypeBadge } from '@/components/ui/Badge'

const TYPE_GRADIENTS: Record<string, string> = {
  movie: 'from-amber-dim/60 to-canvas-1',
  show: 'from-[#1e3a5f] to-canvas-1',
  anime: 'from-[#2e1a4f] to-canvas-1',
  documentary: 'from-[#0a2f2a] to-canvas-1',
  season: 'from-[#1e3a5f] to-canvas-1',
  episode: 'from-[#1e3a5f] to-canvas-1',
  other: 'from-canvas-3 to-canvas-1',
}

const TYPE_GLOW: Record<string, string> = {
  movie: 'rgba(200,137,58,0.25)',
  show: 'rgba(96,165,250,0.2)',
  anime: 'rgba(167,139,250,0.2)',
  documentary: 'rgba(52,211,153,0.2)',
  other: 'rgba(200,137,58,0.15)',
}

function isNewRelease(addedAt: string): boolean {
  return Date.now() - new Date(addedAt).getTime() < 7 * 24 * 60 * 60 * 1000
}

interface PosterPlaceholderProps {
  title: string
  type: string
}

function PosterPlaceholder({ title, type }: PosterPlaceholderProps) {
  const gradient = TYPE_GRADIENTS[type] ?? TYPE_GRADIENTS.other

  const initials = title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className={`absolute inset-0 flex items-center justify-center bg-gradient-to-b ${gradient} shimmer`}>
      <span className="text-3xl font-bold text-white/20 select-none font-mono">{initials}</span>
    </div>
  )
}

interface MediaCardProps {
  item: MediaItem
  priority?: boolean
}

export function MediaCard({ item, priority }: MediaCardProps) {
  const addedAgo = formatDistanceToNow(new Date(item.addedAt), { addSuffix: true })
  const fresh = isNewRelease(item.addedAt)
  const glowColor = TYPE_GLOW[item.type] ?? TYPE_GLOW.other

  return (
    <Link
      href={`/${item.id}`}
      className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber rounded-xl card-lift"
      style={
        {
          '--glow-color': glowColor,
        } as React.CSSProperties
      }
    >
      <article>
        {/* Poster */}
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-canvas-2 ring-1 ring-white/5 group-hover:ring-amber/20 transition-all duration-220">
          {item.poster ? (
            <img
              src={item.poster}
              alt={`${item.title} poster`}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              loading={priority ? 'eager' : 'lazy'}
            />
          ) : (
            <PosterPlaceholder title={item.title} type={item.type} />
          )}

          {/* Hover info overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="absolute bottom-0 left-0 right-0 p-3">
              {item.summary && (
                <p className="text-white/75 text-xs line-clamp-3 mb-2 leading-relaxed">
                  {item.summary}
                </p>
              )}
            </div>
          </div>

          {/* New badge */}
          {fresh && (
            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-amber text-canvas font-semibold tracking-wider">
              New
            </div>
          )}
        </div>

        {/* Info below poster */}
        <div className="mt-2.5 space-y-1">
          <h3
            className="text-sm font-medium text-ink leading-tight line-clamp-2 group-hover:text-amber transition-colors duration-150"
            title={item.title}
          >
            {item.title}
          </h3>
          <div className="flex items-center gap-2">
            <MediaTypeBadge type={item.type} size="xs" />
            {item.year && (
              <span className="text-ink-faint text-xs font-mono">{item.year}</span>
            )}
          </div>
          <p className="text-ink-faint text-xs">{addedAgo}</p>
        </div>
      </article>
    </Link>
  )
}
