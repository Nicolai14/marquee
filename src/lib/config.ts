import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().default('file:./marquee.db'),
  PLEX_URL: z.string().optional(),
  PLEX_TOKEN: z.string().optional(),
  PLEX_SERVER_NAME: z.string().optional(),
  PLEX_LIBRARY_KEYS: z.string().optional(),
  WEBHOOK_SECRET: z.string().optional(),
  ADMIN_TOKEN: z.string().optional(),
  ACCESS_PASSWORD: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().default('http://localhost:3000'),
  NEXT_PUBLIC_APP_NAME: z.string().default('Marquee'),
  DEMO_MODE: z.string().default('false'),
  FEED_VISIBILITY: z.enum(['public', 'private']).default('public'),
})

function parseEnv() {
  const result = envSchema.safeParse(process.env)
  if (!result.success) {
    console.error('Invalid environment variables:', result.error.flatten())
    throw new Error('Invalid environment configuration')
  }
  return result.data
}

let _config: ReturnType<typeof parseEnv> | null = null

function getEnv() {
  if (!_config) {
    _config = parseEnv()
  }
  return _config
}

export function getConfig() {
  const env = getEnv()
  return {
    demoMode: env.DEMO_MODE === 'true',
    plex: {
      url: env.PLEX_URL ?? '',
      token: env.PLEX_TOKEN ?? '',
      serverName: env.PLEX_SERVER_NAME ?? 'Plex Server',
      libraryKeys: env.PLEX_LIBRARY_KEYS
        ? env.PLEX_LIBRARY_KEYS.split(',').map((k) => k.trim()).filter(Boolean)
        : [],
    },
    webhookSecret: env.WEBHOOK_SECRET,
    adminToken: env.ADMIN_TOKEN,
    app: {
      url: env.NEXT_PUBLIC_APP_URL,
      name: env.NEXT_PUBLIC_APP_NAME,
    },
    feedVisibility: env.FEED_VISIBILITY,
    isConfigured: !!(env.PLEX_URL && env.PLEX_TOKEN),
    authEnabled: !!env.ACCESS_PASSWORD,
  }
}

export function validateAdminToken(token: string | null): boolean {
  const config = getConfig()
  if (!config.adminToken) return false
  return token === config.adminToken
}
