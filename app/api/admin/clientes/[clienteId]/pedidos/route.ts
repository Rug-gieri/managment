import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import type { PedidoDto } from '@/lib/server/admin-contracts'
import { mapClientePedido } from '@/lib/server/admin-mappers'
import { adminCookieOptions, ADMIN_TOKEN_COOKIE } from '@/lib/server/admin-auth'
import { getAdminTokenFromCookieStore, requestAdminApi } from '@/lib/server/admin-api'

export async function GET(_: Request, context: { params: Promise<{ clienteId: string }> }) {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) {
    return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
  }

  const { clienteId } = await context.params
  const response = await requestAdminApi<{ pedidos?: PedidoDto[]; error?: string }>('/api/pedidos', { token })

  if (!response.ok) {
    const nextResponse = NextResponse.json({ error: response.data.error || 'Erro ao buscar pedidos.' }, { status: response.status })

    if (response.status === 401) {
      nextResponse.cookies.set(ADMIN_TOKEN_COOKIE, '', { ...adminCookieOptions, maxAge: 0 })
    }

    return nextResponse
  }

  const clienteNumericId = Number(clienteId)
  const pedidos = (response.data.pedidos || [])
    .filter((pedido) => pedido.cliente_id === clienteNumericId)
    .map(mapClientePedido)

  return NextResponse.json({ pedidos })
}
