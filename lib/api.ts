function normalizeBaseUrl(url: string | undefined) {
  return url?.trim().replace(/\/$/, '') || ''
}

export function getSiteUrl() {
  const siteUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_SITE_URL)
  if (siteUrl) {
    return siteUrl
  }

  const apiUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL)
  return apiUrl || '/'
}
