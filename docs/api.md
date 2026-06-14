# API Reference

All endpoints return JSON. Errors use standard HTTP status codes.

## Public Feed

### `GET /api/feed`

Returns the recently added media feed.

**Query parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `type` | string | — | Filter: `movie`, `show`, `season`, `episode` |
| `page` | number | 1 | Page number (1-indexed) |
| `pageSize` | number | 20 | Items per page (max 50) |

**Response:**
```json
{
  "items": [MediaItem],
  "total": 42,
  "page": 1,
  "pageSize": 20,
  "hasMore": true
}
```

### `GET /api/feed/:id`

Returns a single media item by ID.

**Response:** `MediaItem` object or `404`.

## Media Item Schema

```typescript
interface MediaItem {
  id: string
  plexKey: string
  title: string
  type: "movie" | "show" | "season" | "episode" | "anime" | "documentary" | "other"
  year: number | null
  summary: string | null
  poster: string | null        // proxied image URL: /api/plex/image?path=...
  banner: string | null        // proxied image URL: /api/plex/image?path=...
  genres: string[]
  addedAt: string              // ISO 8601 timestamp
  libraryKey: string | null
  libraryName: string | null
  parentTitle: string | null   // e.g. show title for a season
  grandparentTitle: string | null
  seasonCount: number | null
  episodeCount: number | null
  duration: number | null      // milliseconds
  rating: number | null        // 0.0 - 10.0
  studio: string | null
  visibility: "public" | "private"
  createdAt: string            // ISO 8601 timestamp
}
```

## Image Proxy

### `GET /api/plex/image`

Proxies images from your Plex server without exposing your token.

**Query parameters:**

| Parameter | Description |
|-----------|-------------|
| `path` | URL-encoded Plex image path (e.g. `/library/metadata/123/thumb/1`) |

Images are cached for 1 hour with a 24-hour stale-while-revalidate period.

**Security:** Only paths matching `/library/(metadata|sections|media)/` are allowed.

## Webhooks

### `POST /api/webhooks/plex`

Receives Plex media server webhook events.

**Query parameters:**

| Parameter | Description |
|-----------|-------------|
| `secret` | Webhook secret (required if `WEBHOOK_SECRET` is set) |

**Content-Type:** `multipart/form-data` (Plex format) or `application/json`

Returns `200` on success, `204` for unhandled events, `401` for bad secrets.

## Admin (Protected)

All admin endpoints require `Authorization: Bearer <ADMIN_TOKEN>` header.

### `GET /api/admin/status`

Returns server connection status and sync information.

**Response:**
```json
{
  "connected": true,
  "serverName": "My Plex Server",
  "version": "1.32.7.7621",
  "libraries": [
    { "key": "1", "title": "Movies", "type": "movie", "count": 347 }
  ],
  "lastSync": "2024-11-01T14:30:00.000Z",
  "demoMode": false
}
```

### `POST /api/admin/sync`

Triggers a full sync from Plex, fetching recently added items from all configured libraries.

**Response:**
```json
{
  "success": true,
  "itemsAdded": 12
}
```
