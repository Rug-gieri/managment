import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { getAdminTokenFromCookieStore } from '@/lib/server/admin-api'

export async function GET() {
  const token = getAdminTokenFromCookieStore(await cookies())
  return NextResponse.json({ authenticated: Boolean(token) })
}
