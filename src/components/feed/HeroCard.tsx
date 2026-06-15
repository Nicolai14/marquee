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

interface HeroCardProps {
  item: MediaItem
  addedLabel: string
  isNew?: boolean
  variant: 'main' | 'side'
  delay?: number
}

const SPRING = { stiffness: 200, damping: 24, mass: 0.6 }

export function HeroCard({ item, addedLabel, isNew, variant, delay = 0 }: HeroCardProps) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLAnchorElement>(null)
  const isMain = variant === 'main'
  const max = isMain ? 6 : 7

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, SPRING)
  const sy = useSpring(py, SPRING)
  const rotateX = useTransform(sy, [-0.5, 0.5], [max, -max])
  const rotateY = useTransform(sx, [-0.5, 0.5], [-max, max])
  const imgX = useTransform(sx, [-0.5, 0.5], ['-3%', '3%'])
  const imgY = useTransform(sy, [-0.5, 0.5], ['-3%', '3%'])
  const glareX = useTransform(sx, [-0.5, 0.5], ['0%', '100%'])
  const glareY = useTransform(sy, [-0.5, 0.5], ['0%', '100%'])
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.22), transparent 60%)`
  const imgTransform = useMotionTemplate`translate3d(${imgX}, ${imgY}, 0) scale(1.12)`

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

  const radius = isMain ? 'rounded-2xl' : 'rounded-xl'
  const image = item.banner ?? item.poster ?? ''

  return (
    <Link
      ref={ref}
      href={`/${item.id}`}
      onPointerMove={reduce ? undefined : handleMove}
      onPointerLeave={reduce ? undefined : handleLeave}
      className={`group block h-full w-full [perspective:1100px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber ${
        isMain ? 'hero-enter' : 'hero-enter-secondary'
      }`}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      <motion.div
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`relative h-full w-full overflow-hidden ${radius} bg-canvas-1 ring-1 ring-white/5 will-change-transform`}
      >
        {image ? (
          <motion.img
            src={image}
            alt=""
            aria-hidden="true"
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover object-center"
            style={reduce ? { transform: 'scale(1.04)' } : { transform: imgTransform }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-canvas-3 to-canvas-1" />
        )}

        {/* Depth gradients */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/5 ${radius}`} />
        {isMain && (
          <div className={`absolute inset-0 bg-gradient-to-r from-black/55 to-transparent ${radius}`} />
        )}

        {!reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-200 group-hover:opacity-100"
            style={{ backgroundImage: glare }}
          />
        )}

        <div
          className={`absolute inset-0 flex flex-col justify-end ${isMain ? 'p-6 sm:p-8' : 'p-4'}`}
          style={reduce ? undefined : { transform: 'translateZ(40px)' }}
        >
          <div className={`flex items-center gap-2 ${isMain ? 'mb-3' : 'mb-2'}`}>
            <MediaTypeBadge type={item.type} size={isMain ? 'sm' : 'xs'} />
            {isNew && (
              <span className="inline-flex items-center rounded border border-amber/30 bg-amber/20 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-amber">
                Neu
              </span>
            )}
          </div>

          {isMain ? (
            <h2 className="mb-2 text-balance text-2xl font-bold leading-tight text-white transition-colors duration-200 group-hover:text-amber/90 sm:text-3xl md:text-4xl">
              {item.title}
              {item.year && (
                <span className="ml-3 text-xl font-normal text-white/40 sm:text-2xl">
                  {item.year}
                </span>
              )}
            </h2>
          ) : (
            <h3 className="line-clamp-2 text-base font-semibold leading-tight text-white transition-colors duration-200 group-hover:text-amber/90 sm:text-lg">
              {item.title}
              {item.year && (
                <span className="ml-2 text-sm font-normal text-white/40">{item.year}</span>
              )}
            </h3>
          )}

          {isMain && item.summary && (
            <p className="mb-3 hidden max-w-lg text-pretty text-sm leading-relaxed text-white/65 line-clamp-2 sm:block">
              {item.summary}
            </p>
          )}

          <p className={`font-mono text-xs text-white/40 ${isMain ? '' : 'mt-1.5'}`}>{addedLabel}</p>
        </div>
      </motion.div>
    </Link>
  )
}
