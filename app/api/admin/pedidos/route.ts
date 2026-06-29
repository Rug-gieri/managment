import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

import type { PedidoDto } from '@/lib/server/admin-contracts'
import { mapPedido } from '@/lib/server/admin-mappers'
import { adminCookieOptions, ADMIN_TOKEN_COOKIE } from '@/lib/server/admin-auth'
import { getAdminTokenFromCookieStore, requestAdminApi } from '@/lib/server/admin-api'

function cleanupUnauthorized(response: NextResponse, status: number) {
  if (status === 401) {
    response.cookies.set(ADMIN_TOKEN_COOKIE, '', { ...adminCookieOptions, maxAge: 0 })
  }

  return response
}

export async function GET() {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) {
    return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
  }

  const response = await requestAdminApi<{ pedidos?: PedidoDto[]; error?: string }>('/api/pedidos', { token })

  if (!response.ok) {
    return cleanupUnauthorized(
      NextResponse.json({ error: response.data.error || 'Erro ao buscar pedidos.' }, { status: response.status }),
      response.status
    )
  }

  return NextResponse.json({ pedidos: (response.data.pedidos || []).map(mapPedido) })
}

export async function POST(request: NextRequest) {
  return mutatePedido(request, 'POST')
}

export async function PUT(request: NextRequest) {
  return mutatePedido(request, 'PUT')
}

async function mutatePedido(request: NextRequest, method: 'POST' | 'PUT') {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) {
    return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
  }

  const body = await request.json()
  const response = await requestAdminApi<{ pedido?: PedidoDto; error?: string }>('/api/pedidos', {
    method,
    body,
    token,
  })

  if (!response.ok) {
    return cleanupUnauthorized(
      NextResponse.json({ error: response.data.error || 'Erro ao salvar pedido.' }, { status: response.status }),
      response.status
    )
  }

  return NextResponse.json({ pedido: response.data.pedido ? mapPedido(response.data.pedido) : null })
}
