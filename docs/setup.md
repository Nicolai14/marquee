# Setup Guide

## Prerequisites

- Node.js 20+
- A Plex Media Server (local or remote)
- Your Plex authentication token

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/marquee.git
cd marquee
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

```bash
# Your Plex server URL (include port if non-standard)
PLEX_URL=http://192.168.1.100:32400

# Your Plex authentication token
PLEX_TOKEN=your-plex-token-here

# Optional: display name for your server
PLEX_SERVER_NAME=Home Theater

# Secure tokens — generate with: openssl rand -hex 32
WEBHOOK_SECRET=generate-a-random-string
ADMIN_TOKEN=generate-another-random-string
```

### 3. Initialize the database

```bash
npm run db:push
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Sync your library

Trigger the initial sync:

```bash
curl -X POST http://localhost:3000/api/admin/sync \
  -H "Authorization: Bearer your-admin-token"
```

Or visit `/setup` and use the Sync Now button.

## Finding Your Plex Token

**Method 1: Plex Web**
1. Open [Plex Web](https://app.plex.tv)
2. Browse to any media item
3. Click the three-dot menu, then "Get Info"
4. Click "View XML" at the bottom
5. Copy the `X-Plex-Token` value from the URL

**Method 2: Account Settings**
1. Go to [plex.tv/claim](https://www.plex.tv/claim/) and sign in
2. The token appears in the URL: `?token=xxxxxxxxxxxxx`

**Method 3: Direct URL**
```
https://plex.tv/api/v2/user?X-Plex-Token=YOUR_TOKEN&X-Plex-Client-Identifier=marquee&X-Plex-Product=Marquee
```
Sign in with your Plex account credentials.

See the [official Plex documentation](https://support.plex.tv/articles/204059436-finding-an-authentication-token-x-plex-token/) for more methods.

## Demo Mode

Run without a Plex server to preview the UI:

```bash
DEMO_MODE=true npm run dev
```

Demo mode shows 12 sample media items.

## Production Deployment

See the [Docker guide](../docker-compose.yml) for containerized deployment.

For manual production builds:

```bash
npm run build
npm start
```

Set `NEXT_PUBLIC_APP_URL` to your public domain.

## Library Selection

By default, Marquee syncs all libraries. To restrict to specific libraries:

1. Check library keys via the status API:
```bash
curl http://localhost:3000/api/admin/status \
  -H "Authorization: Bearer your-admin-token"
```

2. Set the keys in your `.env`:
```
PLEX_LIBRARY_KEYS=1,2,5
```
