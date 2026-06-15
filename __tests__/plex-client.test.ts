import { mapPlexTypeToMediaType, plexMetadataToMediaItem } from '@/lib/plex'
import type { PlexMetadata } from '@/types/plex'

describe('mapPlexTypeToMediaType', () => {
  it('maps movie type', () => {
    expect(mapPlexTypeToMediaType('movie')).toBe('movie')
  })

  it('maps show type', () => {
    expect(mapPlexTypeToMediaType('show')).toBe('show')
  })

  it('maps season type', () => {
    expect(mapPlexTypeToMediaType('season')).toBe('season')
  })

  it('maps episode type', () => {
    expect(mapPlexTypeToMediaType('episode')).toBe('episode')
  })

  it('maps unknown type to other', () => {
    expect(mapPlexTypeToMediaType('unknown')).toBe('other')
  })
})

describe('plexMetadataToMediaItem', () => {
  const baseMeta: PlexMetadata = {
    ratingKey: '12345',
    key: '/library/metadata/12345',
    title: 'Inception',
    type: 'movie',
    year: 2010,
    summary: 'A thief who steals corporate secrets through dream-sharing technology.',
    thumb: '/library/metadata/12345/thumb/1',
    art: '/library/metadata/12345/art/1',
    addedAt: 1700000000,
    updatedAt: 1700000000,
    duration: 8880000,
    rating: 8.8,
    studio: 'Warner Bros.',
    Genre: [{ tag: 'Science Fiction' }, { tag: 'Thriller' }],
    librarySectionID: '1',
    librarySectionTitle: 'Movies',
  }

  it('maps basic metadata', () => {
    const item = plexMetadataToMediaItem(baseMeta, { title: 'Movies' }, 'http://localhost:3000')

    expect(item.plexKey).toBe('12345')
    expect(item.title).toBe('Inception')
    expect(item.type).toBe('movie')
    expect(item.year).toBe(2010)
    expect(item.rating).toBe(8.8)
    expect(item.studio).toBe('Warner Bros.')
    expect(item.libraryName).toBe('Movies')
  })

  it('extracts genres', () => {
    const item = plexMetadataToMediaItem(baseMeta, { title: 'Movies' }, 'http://localhost:3000')
    expect(item.genres).toEqual(['Science Fiction', 'Thriller'])
  })

  it('converts addedAt timestamp to ISO string', () => {
    const item = plexMetadataToMediaItem(baseMeta, { title: 'Movies' }, 'http://localhost:3000')
    expect(item.addedAt).toBe(new Date(1700000000 * 1000).toISOString())
  })

  it('creates poster proxy URL', () => {
    const item = plexMetadataToMediaItem(baseMeta, { title: 'Movies' }, 'http://localhost:3000')
    expect(item.poster).toContain('/api/plex/image?path=')
    expect(item.poster).toContain(encodeURIComponent('/library/metadata/12345/thumb/1'))
  })

  it('handles missing optional fields', () => {
    const meta: PlexMetadata = {
      ratingKey: '999',
      key: '/library/metadata/999',
      title: 'Minimal',
      type: 'movie',
      addedAt: 1700000000,
      updatedAt: 1700000000,
    }
    const item = plexMetadataToMediaItem(meta, undefined, 'http://localhost:3000')

    expect(item.year).toBeNull()
    expect(item.summary).toBeNull()
    expect(item.poster).toBeNull()
    expect(item.genres).toEqual([])
    expect(item.libraryName).toBeNull()
  })
})
