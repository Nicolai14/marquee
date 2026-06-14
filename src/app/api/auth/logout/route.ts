import { NextRequest, NextResponse } from 'next/server'
import { AUTH_COOKIE } from '@/lib/auth'

export function POST() {
  const response = NextResponse.json({ ok: true })
  response.cookies.delete(AUTH_COOKIE)
  return response
}

export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/login', request.url))
  response.cookies.delete(AUTH_COOKIE)
  return response
}
