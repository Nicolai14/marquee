'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { clsx } from 'clsx'

interface CategorySliderProps {
  title: string
  count: number
  href: string
  accent: string
  sectionIndex?: number
  children: React.ReactNode
}

export function CategorySlider({
  title,
  count,
  href,
  accent,
  sectionIndex = 0,
  children,
}: CategorySliderProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(false)

  const updateEdges = useCallback(() => {
    const el = scroller.current
    if (!el) return
    setCanLeft(el.scrollLeft > 8)
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8)
  }, [])

  useEffect(() => {
    updateEdges()
    const el = scroller.current
    if (!el) return
    el.addEventListener('scroll', updateEdges, { passive: true })
    window.addEventListener('resize', updateEdges)
    return () => {
      el.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
    }
  }, [updateEdges])

  function scrollBy(dir: 1 | -1) {
    const el = scroller.current
    if (!el) return
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: 'smooth' })
  }

  // Pointer drag-to-scroll (mouse only; touch scrolls natively)
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false })

  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType !== 'mouse') return
    const el = scroller.current
    if (!el) return
    drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false }
  }

  function onPointerMove(e: React.PointerEvent) {
    const el = scroller.current
    if (!drag.current.active || !el) return
    const dx = e.clientX - drag.current.startX
    if (Math.abs(dx) > 4) drag.current.moved = true
    el.scrollLeft = drag.current.startScroll - dx
  }

  function endDrag() {
    drag.current.active = false
  }

  // Suppress click after a drag so cards don't navigate on release
  function onClickCapture(e: React.MouseEvent) {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  return (
    <section
      className="section-reveal"
      style={{ '--section-i': sectionIndex } as React.CSSProperties}
      aria-label={title}
    >
      <div className="mb-4 flex items-end justify-between gap-4">
        <Link href={href} className="group flex items-baseline gap-3">
          <h2 className="relative text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {title}
            <span
              className="absolute -bottom-1 left-0 h-0.5 w-full origin-left scale-x-0 rounded-full transition-transform duration-300 ease-out group-hover:scale-x-100"
              style={{ backgroundColor: accent }}
            />
          </h2>
          <span className="font-mono text-sm tabular-nums text-ink-faint">{count}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={href}
            className="text-xs font-medium text-ink-muted transition-colors duration-150 hover:text-ink"
          >
            Alle ansehen
          </Link>
          <div className="hidden items-center gap-1.5 sm:flex">
            <ArrowButton dir={-1} disabled={!canLeft} onClick={() => scrollBy(-1)} />
            <ArrowButton dir={1} disabled={!canRight} onClick={() => scrollBy(1)} />
          </div>
        </div>
      </div>

      <div className="slider-mask">
        <div
          ref={scroller}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={onClickCapture}
          className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-2 pt-1"
        >
          {children}
        </div>
      </div>
    </section>
  )
}

function ArrowButton({
  dir,
  disabled,
  onClick,
}: {
  dir: 1 | -1
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 1 ? 'Weiter' : 'Zurück'}
      className={clsx(
        'flex h-8 w-8 items-center justify-center rounded-full border border-line bg-canvas-1 text-ink-muted',
        'transition-all duration-150 ease-out active:scale-90',
        disabled
          ? 'cursor-not-allowed opacity-30'
          : 'hover:border-amber/40 hover:text-amber'
      )}
    >
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
        <path
          d={dir === 1 ? 'M5.5 3l4 4.5-4 4.5' : 'M9.5 3l-4 4.5 4 4.5'}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
