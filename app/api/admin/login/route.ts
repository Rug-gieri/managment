import { NextRequest, NextResponse } from 'next/server'

import { requestAdminApi } from '@/lib/server/admin-api'
import { adminCookieOptions, ADMIN_TOKEN_COOKIE } from '@/lib/server/admin-auth'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const response = await requestAdminApi<{ token?: string; error?: string }>('/api/admin/login', {
    method: 'POST',
    body,
  })

  if (!response.ok || !response.data.token) {
    return NextResponse.json(
      { error: response.data.error || 'Falha ao autenticar.' },
      { status: response.status }
    )
  }

  const nextResponse = NextResponse.json({ authenticated: true })
  nextResponse.cookies.set(ADMIN_TOKEN_COOKIE, response.data.token, adminCookieOptions)
  return nextResponse
}
