import { NextRequest, NextResponse } from 'next/server'
import { AUTH_COOKIE, AUTH_COOKIE_MAX_AGE, computeSessionToken } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const accessPassword = process.env.ACCESS_PASSWORD
  if (!accessPassword) {
    return NextResponse.json({ error: 'Auth not configured' }, { status: 404 })
  }

  let body: { password?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  if (!body.password || body.password !== accessPassword) {
    await new Promise((r) => setTimeout(r, 400)) // slow down brute force
    return NextResponse.json({ error: 'Wrong password' }, { status: 401 })
  }

  const token = await computeSessionToken(body.password)
  const response = NextResponse.json({ ok: true })
  response.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: AUTH_COOKIE_MAX_AGE,
    path: '/',
  })

  return response
}
