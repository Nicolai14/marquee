import { DEMO_ITEMS } from '@/lib/demo-data'

describe('DEMO_ITEMS', () => {
  it('has items', () => {
    expect(DEMO_ITEMS.length).toBeGreaterThan(0)
  })

  it('all items have required fields', () => {
    for (const item of DEMO_ITEMS) {
      expect(item.id).toBeTruthy()
      expect(item.plexKey).toBeTruthy()
      expect(item.title).toBeTruthy()
      expect(item.type).toBeTruthy()
      expect(item.addedAt).toBeTruthy()
      expect(item.visibility).toBe('public')
    }
  })

  it('all addedAt values are valid dates', () => {
    for (const item of DEMO_ITEMS) {
      const date = new Date(item.addedAt)
      expect(date.toString()).not.toBe('Invalid Date')
    }
  })

  it('genres are arrays', () => {
    for (const item of DEMO_ITEMS) {
      expect(Array.isArray(item.genres)).toBe(true)
    }
  })

  it('has multiple media types', () => {
    const types = new Set(DEMO_ITEMS.map((i) => i.type))
    expect(types.size).toBeGreaterThan(1)
  })

  it('has no duplicate plexKeys', () => {
    const keys = DEMO_ITEMS.map((i) => i.plexKey)
    const unique = new Set(keys)
    expect(unique.size).toBe(keys.length)
  })
})
