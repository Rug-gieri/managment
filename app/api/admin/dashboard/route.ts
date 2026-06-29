import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { mapDashboardMetrics } from '@/lib/server/admin-mappers'
import { requestAdminApi, getAdminTokenFromCookieStore } from '@/lib/server/admin-api'
import { adminCookieOptions, ADMIN_TOKEN_COOKIE } from '@/lib/server/admin-auth'
import type { DashboardMetricsDto } from '@/lib/server/admin-contracts'

export async function GET() {
  const cookieStore = await cookies()
  const token = getAdminTokenFromCookieStore(cookieStore)

  if (!token) {
    return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
  }

  const response = await requestAdminApi<DashboardMetricsDto | { error?: string }>('/api/admin/dashboard', {
    token,
  })

  if (!response.ok) {
    const nextResponse = NextResponse.json(
      { error: 'error' in response.data ? response.data.error || 'Erro ao carregar dashboard.' : 'Erro ao carregar dashboard.' },
      { status: response.status }
    )

    if (response.status === 401) {
      nextResponse.cookies.set(ADMIN_TOKEN_COOKIE, '', { ...adminCookieOptions, maxAge: 0 })
    }

    return nextResponse
  }

  return NextResponse.json({ metrics: mapDashboardMetrics(response.data as DashboardMetricsDto) })
}
