'use client'

import Link from 'next/link'
import { useRef } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from 'motion/react'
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

function PosterPlaceholder({ title, type }: { title: string; type: string }) {
  const gradient = TYPE_GRADIENTS[type] ?? TYPE_GRADIENTS.other
  const initials = title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div
      className={`absolute inset-0 flex items-center justify-center bg-gradient-to-b ${gradient} shimmer`}
    >
      <span className="text-3xl font-bold text-white/20 select-none font-mono">{initials}</span>
    </div>
  )
}

interface MediaCardProps {
  item: MediaItem
  addedLabel: string
  isNew?: boolean
  priority?: boolean
}

const SPRING = { stiffness: 260, damping: 22, mass: 0.5 }
const MAX_TILT = 11

export function MediaCard({ item, addedLabel, isNew, priority }: MediaCardProps) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLAnchorElement>(null)

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, SPRING)
  const sy = useSpring(py, SPRING)
  const rotateX = useTransform(sy, [-0.5, 0.5], [MAX_TILT, -MAX_TILT])
  const rotateY = useTransform(sx, [-0.5, 0.5], [-MAX_TILT, MAX_TILT])
  const glareX = useTransform(sx, [-0.5, 0.5], ['0%', '100%'])
  const glareY = useTransform(sy, [-0.5, 0.5], ['0%', '100%'])
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.4), transparent 55%)`

  function handleMove(e: React.PointerEvent) {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }

  function handleLeave() {
    px.set(0)
    py.set(0)
  }

  const tiltStyle = reduce
    ? undefined
    : { rotateX, rotateY, transformStyle: 'preserve-3d' as const }

  return (
    <Link
      ref={ref}
      href={`/${item.id}`}
      onPointerMove={reduce ? undefined : handleMove}
      onPointerLeave={reduce ? undefined : handleLeave}
      className="group block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber"
    >
      <article>
        <div className="[perspective:900px]">
          <motion.div
            style={tiltStyle}
            className="relative aspect-[2/3] overflow-hidden rounded-xl bg-canvas-2 ring-1 ring-white/5 transition-shadow duration-300 will-change-transform group-hover:ring-amber/25 group-hover:glow-amber"
          >
            {item.poster ? (
              <img
                src={item.poster}
                alt={`${item.title} Poster`}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                loading={priority ? 'eager' : 'lazy'}
              />
            ) : (
              <PosterPlaceholder title={item.title} type={item.type} />
            )}

            {/* Bottom gradient + summary on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              {item.summary && (
                <p
                  className="absolute inset-x-0 bottom-0 line-clamp-3 p-3 text-xs leading-relaxed text-white/80"
                  style={{ transform: 'translateZ(50px)' }}
                >
                  {item.summary}
                </p>
              )}
            </div>

            {/* Pointer glare */}
            {!reduce && (
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-200 group-hover:opacity-100"
                style={{ backgroundImage: glare }}
              />
            )}

            {isNew && (
              <span
                className="absolute right-2 top-2 rounded bg-amber px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-canvas"
                style={{ transform: 'translateZ(60px)' }}
              >
                Neu
              </span>
            )}
          </motion.div>
        </div>

        <div className="mt-2.5 space-y-1">
          <h3
            className="line-clamp-2 text-sm font-medium leading-tight text-ink transition-colors duration-150 group-hover:text-amber"
            title={item.title}
          >
            {item.title}
          </h3>
          <div className="flex items-center gap-2">
            <MediaTypeBadge type={item.type} size="xs" />
            {item.year && <span className="font-mono text-xs text-ink-faint">{item.year}</span>}
          </div>
          <p className="text-xs text-ink-faint">{addedLabel}</p>
        </div>
      </article>
    </Link>
  )
}
