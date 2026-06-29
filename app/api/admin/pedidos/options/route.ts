import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import type { ClienteDto, ProdutoDto } from '@/lib/server/admin-contracts'
import { mapClienteInfo, mapProdutoOption } from '@/lib/server/admin-mappers'
import { adminCookieOptions, ADMIN_TOKEN_COOKIE } from '@/lib/server/admin-auth'
import { getAdminTokenFromCookieStore, requestAdminApi } from '@/lib/server/admin-api'

export async function GET() {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) {
    return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
  }

  const [clientesResponse, produtosResponse] = await Promise.all([
    requestAdminApi<{ clientes?: ClienteDto[]; error?: string }>('/api/clientes', { token }),
    requestAdminApi<{ produtos?: ProdutoDto[]; error?: string }>('/api/produtos', { token }),
  ])

  const failedResponse = [clientesResponse, produtosResponse].find((response) => !response.ok)

  if (failedResponse) {
    const nextResponse = NextResponse.json(
      { error: failedResponse.data.error || 'Erro ao carregar opcoes do pedido.' },
      { status: failedResponse.status }
    )

    if (failedResponse.status === 401) {
      nextResponse.cookies.set(ADMIN_TOKEN_COOKIE, '', { ...adminCookieOptions, maxAge: 0 })
    }

    return nextResponse
  }

  return NextResponse.json({
    clientes: (clientesResponse.data.clientes || []).map(mapClienteInfo),
    produtos: (produtosResponse.data.produtos || []).map(mapProdutoOption),
  })
}
