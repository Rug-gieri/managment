import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

import type { ClienteDto } from '@/lib/server/admin-contracts'
import { mapCliente } from '@/lib/server/admin-mappers'
import { adminCookieOptions, ADMIN_TOKEN_COOKIE } from '@/lib/server/admin-auth'
import { getAdminTokenFromCookieStore, requestAdminApi } from '@/lib/server/admin-api'

async function unauthorizedResponse() {
  return NextResponse.json({ error: 'Sessao expirada.' }, { status: 401 })
}

function clearCookieOnUnauthorized(response: NextResponse, status: number) {
  if (status === 401) {
    response.cookies.set(ADMIN_TOKEN_COOKIE, '', { ...adminCookieOptions, maxAge: 0 })
  }

  return response
}

export async function GET() {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) return unauthorizedResponse()

  const response = await requestAdminApi<{ clientes?: ClienteDto[]; error?: string }>('/api/clientes', { token })

  if (!response.ok) {
    return clearCookieOnUnauthorized(
      NextResponse.json({ error: response.data.error || 'Erro ao buscar clientes.' }, { status: response.status }),
      response.status
    )
  }

  return NextResponse.json({ clientes: (response.data.clientes || []).map(mapCliente) })
}

export async function PUT(request: NextRequest) {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) return unauthorizedResponse()

  const body = await request.json()
  const response = await requestAdminApi<{ cliente?: ClienteDto; error?: string }>('/api/clientes', {
    method: 'PUT',
    body,
    token,
  })

  if (!response.ok) {
    return clearCookieOnUnauthorized(
      NextResponse.json({ error: response.data.error || 'Erro ao atualizar cliente.' }, { status: response.status }),
      response.status
    )
  }

  return NextResponse.json({ cliente: response.data.cliente ? mapCliente(response.data.cliente) : null })
}

export async function DELETE(request: NextRequest) {
  const token = getAdminTokenFromCookieStore(await cookies())
  if (!token) return unauthorizedResponse()

  const body = await request.json()
  const response = await requestAdminApi<{ error?: string }>('/api/clientes', {
    method: 'DELETE',
    body,
    token,
  })

  if (!response.ok) {
    return clearCookieOnUnauthorized(
      NextResponse.json({ error: response.data.error || 'Erro ao excluir cliente.' }, { status: response.status }),
      response.status
    )
  }

  return NextResponse.json({ success: true })
}
