import { ADMIN_TOKEN_COOKIE } from '@/lib/server/admin-auth'

interface RequestAdminApiOptions {
  method?: string
  body?: unknown
  searchParams?: URLSearchParams
  token?: string
}

function normalizeBaseUrl(url: string | undefined) {
  return url?.trim().replace(/\/$/, '') || ''
}

function getAdminApiBaseUrl() {
  const baseUrl = normalizeBaseUrl(process.env.API_URL) || normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL)

  if (!baseUrl) {
    throw new Error('API_URL ou NEXT_PUBLIC_API_URL nao configurada.')
  }

  return baseUrl
}

export function getAdminTokenFromCookieStore(cookieStore: Pick<ReadonlyRequestCookies, 'get'>) {
  return cookieStore.get(ADMIN_TOKEN_COOKIE)?.value || ''
}

export async function parseApiResponse<T>(response: Response): Promise<T> {
  const text = await response.text()

  if (!text) {
    return {} as T
  }

  try {
    return JSON.parse(text) as T
  } catch {
    return { error: text } as T
  }
}

export async function requestAdminApi<T>(path: string, options: RequestAdminApiOptions = {}) {
  const url = new URL(`${getAdminApiBaseUrl()}${path}`)

  if (options.searchParams) {
    url.search = options.searchParams.toString()
  }

  const headers = new Headers()

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  if (options.token) {
    headers.set('x-admin-token', options.token)
  }

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  })

  return {
    ok: response.ok,
    status: response.status,
    data: await parseApiResponse<T>(response),
  }
}

type ReadonlyRequestCookies = {
  get(name: string): { value: string } | undefined
}
