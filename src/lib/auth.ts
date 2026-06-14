export const AUTH_COOKIE = 'marquee_auth'
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

export async function computeSessionToken(password: string): Promise<string> {
  const secret = process.env.WEBHOOK_SECRET ?? 'marquee-fallback-secret'
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(password))
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}
