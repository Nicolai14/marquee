# Plex Webhook Setup

Marquee can receive real-time notifications from Plex when new media is added to your server.

## Requirements

- Plex Pass subscription (required for Plex webhooks)
- Your Marquee instance must be publicly accessible (or reachable from your Plex server)

## Adding the Webhook in Plex

1. Open Plex Web and go to **Settings**
2. Navigate to **Webhooks** (under "Plex Media Server")
3. Click **Add Webhook**
4. Enter your Marquee webhook URL:

```
https://your-domain.com/api/webhooks/plex
```

With webhook secret (recommended):
```
https://your-domain.com/api/webhooks/plex?secret=your-webhook-secret
```

5. Save the webhook

## Securing the Endpoint

Set `WEBHOOK_SECRET` in your environment to require a secret token on all incoming webhook requests. Any request without the correct secret will be rejected with `401 Unauthorized`.

```bash
# Generate a secure secret
openssl rand -hex 32
```

Add the secret to your `.env`:
```
WEBHOOK_SECRET=your-generated-secret
```

Then add `?secret=your-generated-secret` to the webhook URL in Plex settings.

## Supported Events

Marquee processes the following Plex webhook events:

| Event | Description |
|-------|-------------|
| `library.new` | New item added to library |
| `library.on.deck` | Item added to On Deck |

Play events (`media.play`, `media.pause`, etc.) are ignored.

## Local Development

Plex can only reach publicly accessible URLs. For local development, use a tunnel:

```bash
# Using ngrok
ngrok http 3000
# Use the generated https://xxx.ngrok.io URL in Plex settings
```

## Fallback: Manual Sync

If webhooks are unavailable, trigger a full sync via the admin API:

```bash
curl -X POST https://your-domain.com/api/admin/sync \
  -H "Authorization: Bearer your-admin-token"
```

Or set up a cron job to poll periodically.
