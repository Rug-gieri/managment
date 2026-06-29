import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { getAdminTokenFromCookieStore } from '@/lib/server/admin-api'

export default async function Home() {
  const token = getAdminTokenFromCookieStore(await cookies())

  redirect(token ? '/dashboard' : '/login')
}
