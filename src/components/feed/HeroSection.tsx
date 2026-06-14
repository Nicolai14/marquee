import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import type { MediaItem } from '@/types/feed'
import { MediaTypeBadge } from '@/components/ui/Badge'

function isNewRelease(addedAt: string): boolean {
  return Date.now() - new Date(addedAt).getTime() < 7 * 24 * 60 * 60 * 1000
}

interface HeroMainProps {
  item: MediaItem
}

function HeroMain({ item }: HeroMainProps) {
  const addedAgo = formatDistanceToNow(new Date(item.addedAt), { addSuffix: true })
  const fresh = isNewRelease(item.addedAt)

  return (
    <Link
      href={`/${item.id}`}
      className="group relative overflow-hidden rounded-2xl bg-canvas-1 block hero-enter focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber"
      style={{ minHeight: '460px' }}
    >
      {/* Background image with Ken Burns zoom */}
      {(item.banner || item.poster) && (
        <div className="absolute inset-0 overflow-hidden rounded-2xl">
          <img
            src={item.banner ?? item.poster ?? ''}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center hero-zoom"
            loading="eager"
          />
        </div>
      )}
      {!item.banner && !item.poster && (
        <div className="absolute inset-0 bg-gradient-to-br from-canvas-3 to-canvas-1" />
      )}

      {/* Grain texture */}
      <div className="absolute inset-0 grain rounded-2xl" />

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10 rounded-2xl" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent rounded-2xl" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-3">
          <MediaTypeBadge type={item.type} size="sm" />
          {fresh && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono tracking-wide uppercase bg-amber/20 text-amber border border-amber/30">
              New
            </span>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight text-balance mb-2 group-hover:text-amber/90 transition-colors duration-200">
          {item.title}
          {item.year && (
            <span className="text-white/40 font-normal ml-3 text-xl sm:text-2xl">
              {item.year}
            </span>
          )}
        </h2>

        {item.summary && (
          <p className="text-white/65 text-sm leading-relaxed line-clamp-2 max-w-lg mb-3 hidden sm:block">
            {item.summary}
          </p>
        )}

        <p className="text-white/35 text-xs font-mono">{addedAgo}</p>
      </div>

      {/* Hover reveal bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-b-2xl" />
    </Link>
  )
}

interface HeroSideProps {
  item: MediaItem
  delay: number
}

function HeroSide({ item, delay }: HeroSideProps) {
  const addedAgo = formatDistanceToNow(new Date(item.addedAt), { addSuffix: true })
  const fresh = isNewRelease(item.addedAt)

  return (
    <Link
      href={`/${item.id}`}
      className="group relative overflow-hidden rounded-xl bg-canvas-1 block focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber hero-enter-secondary"
      style={{ animationDelay: `${delay}ms` }}
    >
      {(item.banner || item.poster) ? (
        <div className="absolute inset-0 overflow-hidden rounded-xl">
          <img
            src={item.banner ?? item.poster ?? ''}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            loading="eager"
          />
        </div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-canvas-3 to-canvas-1" />
      )}

      {/* Grain */}
      <div className="absolute inset-0 grain rounded-xl" />

      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent rounded-xl" />

      <div className="absolute inset-0 flex flex-col justify-end p-4">
        <div className="flex items-center gap-1.5 mb-2">
          <MediaTypeBadge type={item.type} size="xs" />
          {fresh && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-amber/20 text-amber border border-amber/30">
              New
            </span>
          )}
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-white leading-tight line-clamp-2 group-hover:text-amber/90 transition-colors duration-200">
          {item.title}
          {item.year && (
            <span className="text-white/40 font-normal ml-2 text-sm">{item.year}</span>
          )}
        </h3>
        <p className="text-white/35 text-xs font-mono mt-1.5">{addedAgo}</p>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-b-xl" />
    </Link>
  )
}

interface HeroSectionProps {
  items: MediaItem[]
}

export function HeroSection({ items }: HeroSectionProps) {
  if (items.length === 0) return null

  const [primary, ...secondary] = items.slice(0, 3)

  return (
    <section aria-label="Recently added highlights">
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3" style={{ minHeight: '460px' }}>
        <div className="sm:col-span-3">
          <HeroMain item={primary} />
        </div>
        {secondary.length > 0 && (
          <div className="sm:col-span-2 grid grid-rows-2 gap-3">
            {secondary.map((item, i) => (
              <HeroSide key={item.id} item={item} delay={i * 100 + 100} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
