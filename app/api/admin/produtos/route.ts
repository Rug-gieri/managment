import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

import type { ProdutoDto } from '@/lib/server/admin-contracts'
import { mapProduto } from '@/lib/server/admin-mappers'
import { adminCookieOptions, ADMIN_TOKEN_COOKIE } from '@/lib/server/admin-auth'
import { getAdminTokenFromCookieStore, requestAdminApi } from '@/lib/server/admin-api'

function withUnauthorizedCookieCleanup(response: NextResponse, status: number) {
  if (status === 401) {
    response.cookies.set(ADMIN_TOKEN_COOKIE, '', { ...adminCookieOptions, maxAge: 0 })
  }

  return response
}

export async function GET(request: NextRequest) {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) {
    return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
  }

  const response = await requestAdminApi<{ produtos?: ProdutoDto[]; error?: string }>('/api/produtos', {
    token,
    searchParams: request.nextUrl.searchParams,
  })

  if (!response.ok) {
    return withUnauthorizedCookieCleanup(
      NextResponse.json({ error: response.data.error || 'Erro ao buscar produtos.' }, { status: response.status }),
      response.status
    )
  }

  return NextResponse.json({ produtos: (response.data.produtos || []).map(mapProduto) })
}

export async function POST(request: NextRequest) {
  return saveProduto(request, 'POST')
}

export async function PUT(request: NextRequest) {
  return saveProduto(request, 'PUT')
}

async function saveProduto(request: NextRequest, method: 'POST' | 'PUT') {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) {
    return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
  }

  const body = await request.json()
  const response = await requestAdminApi<{ produto?: ProdutoDto; error?: string }>('/api/produtos', {
    method,
    body,
    token,
  })

  if (!response.ok) {
    return withUnauthorizedCookieCleanup(
      NextResponse.json({ error: response.data.error || 'Erro ao salvar produto.' }, { status: response.status }),
      response.status
    )
  }

  return NextResponse.json({ produto: response.data.produto ? mapProduto(response.data.produto) : null })
}

export async function DELETE(request: NextRequest) {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) {
    return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
  }

  const body = await request.json()
  const response = await requestAdminApi<{ error?: string }>('/api/produtos', {
    method: 'DELETE',
    body,
    token,
  })

  if (!response.ok) {
    return withUnauthorizedCookieCleanup(
      NextResponse.json({ error: response.data.error || 'Erro ao excluir produto.' }, { status: response.status }),
      response.status
    )
  }

  return NextResponse.json({ success: true })
}
