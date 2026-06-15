import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { AUTH_COOKIE, computeSessionToken } from '@/lib/auth'

const BYPASS_PREFIXES = [
  '/login',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/admin',
  '/api/webhooks',
  '/setup',
  '/_next',
  '/favicon.ico',
]

export async function middleware(request: NextRequest) {
  const password = process.env.ACCESS_PASSWORD
  if (!password) return NextResponse.next()

  const { pathname } = request.nextUrl
  if (BYPASS_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  const sessionCookie = request.cookies.get(AUTH_COOKIE)?.value
  if (sessionCookie) {
    const expected = await computeSessionToken(password)
    if (sessionCookie === expected) return NextResponse.next()
  }

  const loginUrl = new URL('/login', request.url)
  const next = pathname !== '/' ? pathname : undefined
  if (next) loginUrl.searchParams.set('next', next)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
