import type { MediaItem } from '@/types/feed'
import { enrich } from '@/lib/media'
import { HeroCard } from '@/components/feed/HeroCard'

interface HeroSectionProps {
  items: MediaItem[]
}

export function HeroSection({ items }: HeroSectionProps) {
  if (items.length === 0) return null

  const [primary, ...secondary] = items.slice(0, 3)
  const primaryE = enrich(primary)

  return (
    <section aria-label="Zuletzt hinzugefügt">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5" style={{ minHeight: '460px' }}>
        <div className="sm:col-span-3">
          <HeroCard
            item={primaryE.item}
            addedLabel={primaryE.addedLabel}
            isNew={primaryE.isNew}
            variant="main"
          />
        </div>
        {secondary.length > 0 && (
          <div className="grid grid-rows-2 gap-3 sm:col-span-2">
            {secondary.map((item, i) => {
              const e = enrich(item)
              return (
                <HeroCard
                  key={item.id}
                  item={e.item}
                  addedLabel={e.addedLabel}
                  isNew={e.isNew}
                  variant="side"
                  delay={i * 100 + 100}
                />
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
