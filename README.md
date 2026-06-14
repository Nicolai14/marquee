# Marquee

A self-hosted, open-source media showcase for Plex. Connect your server and get a clean, public recently-added feed.

![Marquee feed screenshot](docs/screenshot.png)

## What it does

Marquee listens to your Plex server via webhooks and builds a browsable feed of recently added media. Movies, TV shows, anime, documentaries - filtered and displayed in a clean, dark UI.

Key behaviors:
- Plex webhook receiver processes new items in real time
- Polling fallback via manual sync or scheduled cron
- Image proxy prevents token exposure in the browser
- Demo mode runs without any Plex server
- Public JSON feed at `/api/feed` for external consumption

## Quick start

```bash
git clone https://github.com/your-username/marquee.git
cd marquee
npm install
cp .env.example .env  # edit with your Plex credentials
npm run db:push
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

**No Plex server? Run demo mode:**
```bash
DEMO_MODE=true npm run dev
```

## Configuration

Copy `.env.example` to `.env` and set these values:

| Variable | Required | Description |
|----------|----------|-------------|
| `PLEX_URL` | Yes | Your Plex server URL, e.g. `http://192.168.1.x:32400` |
| `PLEX_TOKEN` | Yes | Plex authentication token |
| `PLEX_SERVER_NAME` | No | Display name shown in the UI |
| `PLEX_LIBRARY_KEYS` | No | Comma-separated library keys to sync (empty = all) |
| `WEBHOOK_SECRET` | Recommended | Random string to secure the webhook endpoint |
| `ADMIN_TOKEN` | Recommended | Random string to protect admin API routes |
| `DEMO_MODE` | No | Set to `"true"` to run without a Plex server |

Generate secure tokens:
```bash
openssl rand -hex 32
```

[Full setup guide](docs/setup.md) | [Finding your Plex token](docs/setup.md#finding-your-plex-token)

## Docker

```bash
cp .env.example .env  # configure first
docker compose up -d
```

The SQLite database is persisted in a named volume. To reset:
```bash
docker compose down -v
```

## Plex webhook setup

Add your webhook URL in Plex settings under **Webhooks**:

```
https://your-domain.com/api/webhooks/plex?secret=your-webhook-secret
```

Requires a Plex Pass subscription. For local development, use [ngrok](https://ngrok.com) to expose your local server.

[Full webhook documentation](docs/webhooks.md)

## Manual sync

Trigger a full library sync without webhooks:

```bash
curl -X POST https://your-domain.com/api/admin/sync \
  -H "Authorization: Bearer your-admin-token"
```

Useful for the initial import or scheduled polling via cron.

## API

The feed is available as a JSON API:

```
GET /api/feed                    # paginated feed
GET /api/feed?type=movie         # filtered by type
GET /api/feed?page=2&pageSize=50 # pagination
GET /api/feed/:id                # single item
```

[Full API reference](docs/api.md)

## Tech stack

- **Next.js 14** (App Router, React Server Components)
- **TypeScript** (strict mode)
- **Prisma** with SQLite (portable, zero-dependency database)
- **Tailwind CSS**
- **Zod** for runtime validation
- **Docker** with multi-stage build

## Project structure

```
src/
  app/              # Next.js App Router pages and API routes
    api/
      feed/         # Public JSON feed
      webhooks/     # Plex webhook receiver
      plex/image/   # Image proxy (hides Plex token)
      admin/        # Protected admin endpoints
  components/
    feed/           # MediaCard, HeroSection, FilterBar
    layout/         # Header, Footer
    ui/             # Badge, LoadingSpinner
  lib/
    plex.ts         # Plex API client + metadata mapper
    config.ts       # Zod-validated environment config
    db.ts           # Prisma singleton
    demo-data.ts    # Demo mode content
  types/
    feed.ts         # MediaItem, FeedResponse types
    plex.ts         # Plex API response types
prisma/
  schema.prisma     # Database schema
  seed.ts           # Demo data seeder
__tests__/          # Jest unit tests
docs/               # Setup, webhook, API documentation
```

## Security notes

- **Never commit `.env`** - it is in `.gitignore`. Your Plex token gives full read access to your library.
- All Plex images are proxied server-side through `/api/plex/image` - the token is never sent to the browser.
- The `/api/admin/*` endpoints require `Authorization: Bearer <ADMIN_TOKEN>`.
- Set `WEBHOOK_SECRET` and add `?secret=...` to your webhook URL to reject unauthorized POST requests.
- Plex tokens are stored only in your `.env` file and environment variables, never in the database.
- Set `FEED_VISIBILITY=private` to prevent search engine indexing (adds `noindex` meta tag).

## Contributing

Issues and PRs welcome. Please read through the existing code style before submitting.

```bash
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm test           # Jest
```

## License

MIT
