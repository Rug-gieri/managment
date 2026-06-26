function normalizeBaseUrl(url: string | undefined) {
  return url?.trim().replace(/\/$/, '') || ''
}

export function getApiUrl(path: string) {
  const baseUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL)
  return baseUrl ? `${baseUrl}${path}` : path
}

export function getSiteUrl() {
  const siteUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_SITE_URL)
  if (siteUrl) {
    return siteUrl
  }

  const apiUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL)
  return apiUrl || '/'
}

export function getAdminToken() {
  if (typeof window === 'undefined') {
    return ''
  }

  return localStorage.getItem('admin_token') || ''
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  const token = getAdminToken()

  if (token && !headers.has('x-admin-token')) {
    headers.set('x-admin-token', token)
  }

  return fetch(getApiUrl(path), {
    ...init,
    headers,
  })
}
